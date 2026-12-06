package com.chatbot.dto;

import com.chatbot.model.Conversation;

import java.time.Instant;

public record ConversationDto(String id, String title, String category, Instant updatedAt) {
    public static ConversationDto from(Conversation c) {
        return new ConversationDto(c.getId(), c.getTitle(), c.getCategory(), c.getUpdatedAt());
    }
}
