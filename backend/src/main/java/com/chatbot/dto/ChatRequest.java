package com.chatbot.dto;

/** conversationId is null/blank for a new chat. category is only used for new chats. */
public record ChatRequest(String conversationId, String message, String category) {
}
