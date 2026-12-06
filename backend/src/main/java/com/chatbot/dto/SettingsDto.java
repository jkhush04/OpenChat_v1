package com.chatbot.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record SettingsDto(
        @NotBlank(message = "Chatbot name is required") @Size(max = 30, message = "Chatbot name is too long") String chatbotName,
        @Pattern(regexp = "light|dark", message = "Theme must be light or dark") String theme) {
}
