package com.chatbot.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RatingRequest(
        @NotNull(message = "Rating is required") @Pattern(regexp = "UP|DOWN", message = "Rating must be UP or DOWN") String rating,
        @Size(max = 500, message = "Feedback is too long") String feedback) {
}
