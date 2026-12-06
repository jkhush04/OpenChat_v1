package com.chatbot.repository;

import com.chatbot.model.Message;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface MessageRepository extends MongoRepository<Message, String> {
    List<Message> findByConversationIdOrderByCreatedAtAsc(String conversationId);

    List<Message> findTop10ByConversationIdOrderByCreatedAtDesc(String conversationId);

    Optional<Message> findByIdAndUserId(String id, String userId);

    void deleteByConversationId(String conversationId);
}
