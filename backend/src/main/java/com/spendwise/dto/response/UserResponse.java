package com.spendwise.dto.response;

import lombok.*;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class UserResponse {
    private Long id;
    private String fullName;
    private String email;
    private String currency;
    private String timezone;
    private String role;
    private String avatarUrl;
}
