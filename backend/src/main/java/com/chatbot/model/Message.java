package com.chatbot.model;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Getter
@Setter
@NoArgsConstructor
@Document("messages")
@CompoundIndex(name = "conversation_created", def = "{'conversationId': 1, 'createdAt': 1}")
public class Message {
    @Id
    private String id;

    private String conversationId;
    private String userId;
    private String role; // user | assistant
    private String content;
    private String rating; // UP | DOWN | null
    private String feedback;
    private Instant createdAt;

    public static Message of(String conversationId, String userId, String role, String content, Instant createdAt) {
        Message m = new Message();
        m.conversationId = conversationId;
        m.userId = userId;
        m.role = role;
        m.content = content;
        m.createdAt = createdAt;
        return m;
    }
}
