package com.portfolio.fooddelivery.service;

import com.portfolio.fooddelivery.dto.request.LoginRequest;
import com.portfolio.fooddelivery.dto.request.RegisterRequest;
import com.portfolio.fooddelivery.dto.response.AuthResponse;
import com.portfolio.fooddelivery.dto.response.UserResponse;
import com.portfolio.fooddelivery.exception.ApiException;
import com.portfolio.fooddelivery.exception.ResourceNotFoundException;
import com.portfolio.fooddelivery.mapper.UserMapper;
import com.portfolio.fooddelivery.model.User;
import com.portfolio.fooddelivery.model.enums.Role;
import com.portfolio.fooddelivery.model.enums.UserStatus;
import com.portfolio.fooddelivery.repository.UserRepository;
import com.portfolio.fooddelivery.security.JwtTokenProvider;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Set;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider jwtTokenProvider;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            JwtTokenProvider jwtTokenProvider
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtTokenProvider = jwtTokenProvider;
    }

    public AuthResponse register(RegisterRequest request) {
        String email = request.getEmail().trim().toLowerCase();

        if (userRepository.existsByEmail(email)) {
            throw new ApiException("Email already exists");
        }

        Role role = resolveRole(request.getRole());
        User user = User.builder()
                .fullName(request.getFullName().trim())
                .email(email)
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .phone(request.getPhone().trim())
                .roles(Set.of(role))
                .status(UserStatus.ACTIVE)
                .build();

        userRepository.save(user);

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, request.getPassword())
        );
        String token = jwtTokenProvider.generateToken(authentication);

        return AuthResponse.builder()
                .accessToken(token)
                .tokenType("Bearer")
                .user(UserMapper.toResponse(user))
                .build();
    }

    public AuthResponse login(LoginRequest request) {
        String email = request.getEmail().trim().toLowerCase();

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, request.getPassword())
        );

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));

        String token = jwtTokenProvider.generateToken(authentication);

        return AuthResponse.builder()
                .accessToken(token)
                .tokenType("Bearer")
                .user(UserMapper.toResponse(user))
                .build();
    }

    public UserResponse getCurrentUser(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));
        return UserMapper.toResponse(user);
    }

    private Role resolveRole(String rawRole) {
        String normalizedRole = rawRole.trim().toUpperCase();

        if (!normalizedRole.startsWith("ROLE_")) {
            normalizedRole = "ROLE_" + normalizedRole;
        }

        try {
            return Role.valueOf(normalizedRole);
        } catch (IllegalArgumentException exception) {
            throw new ApiException("Unsupported role: " + rawRole);
        }
    }
}
