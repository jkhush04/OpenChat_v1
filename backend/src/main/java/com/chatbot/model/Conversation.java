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
@Document("conversations")
@CompoundIndex(name = "user_updated", def = "{'userId': 1, 'updatedAt': -1}")
public class Conversation {
    @Id
    private String id;

    private String userId;
    private String title;
    private String category; // casual | professional | creative
    private Instant createdAt;
    private Instant updatedAt;
}
