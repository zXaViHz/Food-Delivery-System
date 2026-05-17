package com.portfolio.fooddelivery.model;

import com.portfolio.fooddelivery.model.enums.Role;
import com.portfolio.fooddelivery.model.enums.UserStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "users")
public class User {

    @Id
    private String id;

    private String fullName;

    @Indexed(unique = true)
    private String email;

    private String passwordHash;
    private String phone;

    @Builder.Default
    private Set<Role> roles = new HashSet<>();

    @Builder.Default
    private UserStatus status = UserStatus.ACTIVE;

    @Builder.Default
    private List<Address> addresses = new ArrayList<>();

    private DriverProfile driverProfile;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Address {

        private String id;
        private String label;
        private String receiverName;
        private String phone;
        private String line1;
        private String ward;
        private String district;
        private String city;
        private boolean defaultAddress;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DriverProfile {

        private String vehicleType;
        private String licensePlate;

        @Builder.Default
        private boolean online = false;

        @Builder.Default
        private double rating = 5.0;
    }
}
