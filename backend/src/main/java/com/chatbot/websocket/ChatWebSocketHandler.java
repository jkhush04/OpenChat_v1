package com.chatbot.websocket;

import com.chatbot.common.ApiException;
import com.chatbot.dto.ChatRequest;
import com.chatbot.dto.ChatResponse;
import com.chatbot.security.JwtService;
import com.chatbot.service.ChatService;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;
import org.springframework.web.util.UriComponentsBuilder;

import java.io.IOException;
import java.util.Map;

/**
 * Connect to ws://host:8080/ws/chat?token=JWT
 * Client sends:  {"conversationId": null | "id", "message": "text", "category": "casual"}
 * Server sends:  {"type":"reply","data":{...ChatResponse...}}  or  {"type":"error","error":"..."}
 */
@Component
public class ChatWebSocketHandler extends TextWebSocketHandler {
    private static final Logger log = LoggerFactory.getLogger(ChatWebSocketHandler.class);
    private static final String USER_ID = "userId";

    private final JwtService jwtService;
    private final ChatService chatService;
    private final ObjectMapper mapper;

    public ChatWebSocketHandler(JwtService jwtService, ChatService chatService, ObjectMapper mapper) {
        this.jwtService = jwtService;
        this.chatService = chatService;
        this.mapper = mapper;
    }

    @Override
    public void afterConnectionEstablished(WebSocketSession session) throws Exception {
        String token = UriComponentsBuilder.fromUri(session.getUri()).build().getQueryParams().getFirst("token");
        String userId = token == null ? null : jwtService.validate(token);
        if (userId == null) {
            session.close(CloseStatus.POLICY_VIOLATION.withReason("Unauthorized"));
            return;
        }
        session.getAttributes().put(USER_ID, userId);
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) throws IOException {
        String userId = (String) session.getAttributes().get(USER_ID);
        if (userId == null) {
            return;
        }
        try {
            ChatRequest request = mapper.readValue(message.getPayload(), ChatRequest.class);
            ChatResponse response = chatService.sendMessage(userId, request);
            send(session, Map.of("type", "reply", "data", response));
        } catch (JsonProcessingException e) {
            send(session, Map.of("type", "error", "error", "Invalid message format"));
        } catch (ApiException e) {
            send(session, Map.of("type", "error", "error", e.getMessage()));
        } catch (Exception e) {
            log.error("Chat failed", e);
            send(session, Map.of("type", "error", "error", "Something went wrong"));
        }
    }

    private void send(WebSocketSession session, Map<String, Object> payload) throws IOException {
        if (session.isOpen()) {
            session.sendMessage(new TextMessage(mapper.writeValueAsString(payload)));
        }
    }
}
