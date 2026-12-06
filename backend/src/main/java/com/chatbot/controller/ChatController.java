package com.chatbot.controller;

import com.chatbot.dto.ChatRequest;
import com.chatbot.dto.ChatResponse;
import com.chatbot.dto.ConversationDto;
import com.chatbot.dto.MessageDto;
import com.chatbot.dto.RatingRequest;
import com.chatbot.service.ChatService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api")
public class ChatController {
    private final ChatService chatService;

    public ChatController(ChatService chatService) {
        this.chatService = chatService;
    }

    /** Same logic the WebSocket uses; handy for testing with Postman. */
    @PostMapping("/chat")
    public ChatResponse chat(@AuthenticationPrincipal String userId, @RequestBody ChatRequest req) {
        return chatService.sendMessage(userId, req);
    }

    @GetMapping("/conversations")
    public List<ConversationDto> conversations(@AuthenticationPrincipal String userId) {
        return chatService.listConversations(userId);
    }

    @GetMapping("/conversations/{id}/messages")
    public List<MessageDto> messages(@AuthenticationPrincipal String userId, @PathVariable String id) {
        return chatService.getMessages(userId, id);
    }

    @DeleteMapping("/conversations/{id}")
    public ResponseEntity<Void> delete(@AuthenticationPrincipal String userId, @PathVariable String id) {
        chatService.deleteConversation(userId, id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/messages/{id}/rating")
    public MessageDto rate(@AuthenticationPrincipal String userId, @PathVariable String id,
                           @Valid @RequestBody RatingRequest req) {
        return chatService.rate(userId, id, req);
    }
}
