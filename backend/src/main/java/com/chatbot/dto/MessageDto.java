package com.chatbot.dto;

import com.chatbot.model.Message;

import java.time.Instant;

public record MessageDto(String id, String role, String content, String rating, String feedback, Instant createdAt) {
    public static MessageDto from(Message m) {
        return new MessageDto(m.getId(), m.getRole(), m.getContent(), m.getRating(), m.getFeedback(), m.getCreatedAt());
    }
}
