package com.chatbot.service;

import com.chatbot.common.ApiException;
import com.chatbot.common.RateLimiter;
import com.chatbot.dto.ChatRequest;
import com.chatbot.dto.ChatResponse;
import com.chatbot.dto.ConversationDto;
import com.chatbot.dto.MessageDto;
import com.chatbot.dto.RatingRequest;
import com.chatbot.model.Conversation;
import com.chatbot.model.Message;
import com.chatbot.repository.ConversationRepository;
import com.chatbot.repository.MessageRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Set;

@Service
public class ChatService {
    private static final Set<String> CATEGORIES = Set.of("casual", "professional", "creative");
    private static final int MAX_MESSAGE_LENGTH = 4000;

    private final ConversationRepository conversations;
    private final MessageRepository messages;
    private final AiService ai;
    private final RateLimiter rateLimiter;

    public ChatService(ConversationRepository conversations, MessageRepository messages,
                       AiService ai, RateLimiter rateLimiter) {
        this.conversations = conversations;
        this.messages = messages;
        this.ai = ai;
        this.rateLimiter = rateLimiter;
    }

    public ChatResponse sendMessage(String userId, ChatRequest req) {
        String text = req.message() == null ? "" : req.message().trim();
        if (text.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Message cannot be empty");
        }
        if (text.length() > MAX_MESSAGE_LENGTH) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Message is too long (max " + MAX_MESSAGE_LENGTH + " characters)");
        }
        rateLimiter.check(userId);

        Conversation conversation;
        List<Message> history;
        if (req.conversationId() == null || req.conversationId().isBlank()) {
            String category = req.category() == null ? "casual" : req.category().trim().toLowerCase();
            if (!CATEGORIES.contains(category)) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Unknown category");
            }
            conversation = new Conversation();
            conversation.setUserId(userId);
            conversation.setCategory(category);
            conversation.setTitle(makeTitle(text));
            conversation.setCreatedAt(Instant.now());
            history = List.of();
        } else {
            conversation = findOwned(userId, req.conversationId());
            history = recentHistory(conversation.getId());
        }

        Instant userTime = Instant.now();
        String reply = ai.reply(conversation.getCategory(), history, text);

        // Save only after the AI answered, so a failed call leaves nothing half-saved.
        Instant replyTime = Instant.now();
        conversation.setUpdatedAt(replyTime);
        conversation = conversations.save(conversation);

        Message userMessage = messages.save(Message.of(conversation.getId(), userId, "user", text, userTime));
        Message assistantMessage = messages.save(Message.of(conversation.getId(), userId, "assistant", reply, replyTime));

        return new ChatResponse(conversation.getId(), conversation.getTitle(), conversation.getCategory(),
                MessageDto.from(userMessage), MessageDto.from(assistantMessage));
    }

    public List<ConversationDto> listConversations(String userId) {
        return conversations.findByUserIdOrderByUpdatedAtDesc(userId).stream().map(ConversationDto::from).toList();
    }

    public List<MessageDto> getMessages(String userId, String conversationId) {
        Conversation c = findOwned(userId, conversationId);
        return messages.findByConversationIdOrderByCreatedAtAsc(c.getId()).stream().map(MessageDto::from).toList();
    }

    public void deleteConversation(String userId, String conversationId) {
        Conversation c = findOwned(userId, conversationId);
        messages.deleteByConversationId(c.getId());
        conversations.delete(c);
    }

    public MessageDto rate(String userId, String messageId, RatingRequest req) {
        Message m = messages.findByIdAndUserId(messageId, userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Message not found"));
        if (!"assistant".equals(m.getRole())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Only assistant replies can be rated");
        }
        m.setRating(req.rating());
        m.setFeedback(req.feedback() == null || req.feedback().isBlank() ? null : req.feedback().trim());
        return MessageDto.from(messages.save(m));
    }

    private Conversation findOwned(String userId, String conversationId) {
        return conversations.findByIdAndUserId(conversationId, userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Conversation not found"));
    }

    /** The last 10 messages, oldest first, sent to the AI as context. */
    private List<Message> recentHistory(String conversationId) {
        List<Message> latest = new ArrayList<>(messages.findTop10ByConversationIdOrderByCreatedAtDesc(conversationId));
        Collections.reverse(latest);
        return latest;
    }

    private String makeTitle(String text) {
        String oneLine = text.replaceAll("\\s+", " ");
        return oneLine.length() > 40 ? oneLine.substring(0, 40) + "..." : oneLine;
    }
}
