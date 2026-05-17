package com.portfolio.fooddelivery.mapper;

import com.portfolio.fooddelivery.dto.response.UserResponse;
import com.portfolio.fooddelivery.model.User;

public final class UserMapper {

    private UserMapper() {
    }

    public static UserResponse toResponse(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .roles(user.getRoles())
                .build();
    }
}
