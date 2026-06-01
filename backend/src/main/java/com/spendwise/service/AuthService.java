package com.spendwise.service;

import com.spendwise.dto.request.*;
import com.spendwise.dto.response.*;
import com.spendwise.entity.User;
import com.spendwise.exception.*;
import com.spendwise.repository.UserRepository;
import com.spendwise.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class AuthService {

    private final UserRepository userRepo;
    private final PasswordEncoder encoder;
    private final JwtTokenProvider jwtProvider;

    public AuthResponse register(RegisterRequest req) {
        if (userRepo.existsByEmail(req.getEmail())) {
            throw new BadRequestException("Email already in use");
        }
        User user = User.builder()
                .fullName(req.getFullName())
                .email(req.getEmail())
                .passwordHash(encoder.encode(req.getPassword()))
                .currency(req.getCurrency() != null ? req.getCurrency() : "USD")
                .build();
        userRepo.save(user);
        String token = jwtProvider.generateAccessToken(
                user.getId(), user.getEmail(), user.getRole().name());
        return new AuthResponse(token, toUserResponse(user));
    }

    public AuthResponse login(LoginRequest req) {
        User user = userRepo.findByEmail(req.getEmail())
                .orElseThrow(() -> new UnauthorizedException("Invalid credentials"));
        if (!encoder.matches(req.getPassword(), user.getPasswordHash())) {
            throw new UnauthorizedException("Invalid credentials");
        }
        if (!user.isActive()) {
            throw new UnauthorizedException("Account is disabled");
        }
        String token = jwtProvider.generateAccessToken(
                user.getId(), user.getEmail(), user.getRole().name());
        return new AuthResponse(token, toUserResponse(user));
    }

    private UserResponse toUserResponse(User u) {
        return UserResponse.builder()
                .id(u.getId())
                .fullName(u.getFullName())
                .email(u.getEmail())
                .currency(u.getCurrency())
                .timezone(u.getTimezone())
                .role(u.getRole().name())
                .avatarUrl(u.getAvatarUrl())
                .build();
    }
}
