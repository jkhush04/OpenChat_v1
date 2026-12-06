package com.chatbot.dto;

public record ChatResponse(String conversationId, String title, String category,
                           MessageDto userMessage, MessageDto assistantMessage) {
}
