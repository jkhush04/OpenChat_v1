package com.chatbot.dto;

import com.chatbot.model.User;

public record AuthResponse(String token, String name, String email, String chatbotName, String theme) {
    public static AuthResponse of(String token, User u) {
        return new AuthResponse(token, u.getName(), u.getEmail(), u.getChatbotName(), u.getTheme());
    }
}
