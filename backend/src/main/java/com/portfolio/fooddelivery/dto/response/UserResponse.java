package com.portfolio.fooddelivery.dto.response;

import com.portfolio.fooddelivery.model.enums.Role;
import lombok.Builder;
import lombok.Data;

import java.util.Set;

@Data
@Builder
public class UserResponse {

    private String id;
    private String fullName;
    private String email;
    private String phone;
    private Set<Role> roles;
}
