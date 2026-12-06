package com.chatbot.service;

import com.chatbot.common.ApiException;
import com.chatbot.model.Message;
import com.fasterxml.jackson.databind.JsonNode;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/** Calls Gemini through its OpenAI-compatible chat completions endpoint. */
@Service
public class AiService {
    private static final Logger log = LoggerFactory.getLogger(AiService.class);

    private static final Map<String, String> PROMPTS = Map.of(
            "casual", "You are a friendly assistant. Reply in a relaxed, conversational tone.",
            "professional", "You are a professional assistant. Reply in a clear, formal and concise tone.",
            "creative", "You are a creative assistant. Reply with imaginative and expressive ideas.");

    private final RestClient client;
    private final String url;
    private final String apiKey;
    private final String model;

    public AiService(@Value("${app.ai.url}") String url,
                     @Value("${app.ai.api-key}") String apiKey,
                     @Value("${app.ai.model}") String model) {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofSeconds(10));
        factory.setReadTimeout(Duration.ofSeconds(60));
        this.client = RestClient.builder().requestFactory(factory).build();
        this.url = url;
        this.apiKey = apiKey;
        this.model = model;
    }

    /**
     * Only the first message of a chat (empty history) is cached, so a repeated opening
     * question returns instantly. Replies that depend on earlier messages are never cached.
     */
    @Cacheable(value = "aiReplies", key = "#category + '|' + #userMessage", condition = "#history.isEmpty()")
    public String reply(String category, List<Message> history, String userMessage) {
        if (apiKey == null || apiKey.isBlank()) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "AI is not configured. Set the GEMINI_API_KEY variable.");
        }

        List<Map<String, String>> messages = new ArrayList<>();
        messages.add(Map.of("role", "system", "content", PROMPTS.getOrDefault(category, PROMPTS.get("casual"))));
        for (Message m : history) {
            messages.add(Map.of("role", m.getRole(), "content", m.getContent()));
        }
        messages.add(Map.of("role", "user", "content", userMessage));

        try {
            JsonNode response = client.post()
                    .uri(url)
                    .header("Authorization", "Bearer " + apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of("model", model, "messages", messages))
                    .retrieve()
                    .body(JsonNode.class);

            String content = response == null ? ""
                    : response.path("choices").path(0).path("message").path("content").asText("");
            if (content.isBlank()) {
                throw new ApiException(HttpStatus.BAD_GATEWAY, "The AI returned an empty reply. Please try again.");
            }
            return content;
        } catch (ResourceAccessException e) {
            log.warn("AI request failed or timed out: {}", e.getMessage());
            throw new ApiException(HttpStatus.GATEWAY_TIMEOUT, "The AI service timed out. Please try again.");
        } catch (RestClientResponseException e) {
            log.warn("AI service error {}: {}", e.getStatusCode(), e.getResponseBodyAsString());
            throw new ApiException(HttpStatus.BAD_GATEWAY, "The AI service returned an error. Please try again.");
        }
    }
}
