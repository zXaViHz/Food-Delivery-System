package com.portfolio.fooddelivery.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "restaurants")
public class Restaurant {

    @Id
    private String id;

    @Indexed
    private String ownerId;

    private String name;
    private String description;
    private String address;
    private String cuisineType;
    private String imageUrl;

    @Builder.Default
    private double rating = 0.0;

    @Field("isActive")
    @Builder.Default
    private boolean isActive = true;

    private OperatingHours operatingHours;

    @Builder.Default
    private List<MenuItem> menu = new ArrayList<>();

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;
}
