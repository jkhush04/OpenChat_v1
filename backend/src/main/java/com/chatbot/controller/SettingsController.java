package com.chatbot.controller;

import com.chatbot.common.ApiException;
import com.chatbot.dto.SettingsDto;
import com.chatbot.model.User;
import com.chatbot.repository.UserRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/settings")
public class SettingsController {
    private final UserRepository users;

    public SettingsController(UserRepository users) {
        this.users = users;
    }

    @GetMapping
    public SettingsDto get(@AuthenticationPrincipal String userId) {
        User u = findUser(userId);
        return new SettingsDto(u.getChatbotName(), u.getTheme());
    }

    @PutMapping
    public SettingsDto update(@AuthenticationPrincipal String userId, @Valid @RequestBody SettingsDto req) {
        User u = findUser(userId);
        u.setChatbotName(req.chatbotName().trim());
        if (req.theme() != null) {
            u.setTheme(req.theme());
        }
        users.save(u);
        return new SettingsDto(u.getChatbotName(), u.getTheme());
    }

    private User findUser(String userId) {
        return users.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "User not found"));
    }
}
