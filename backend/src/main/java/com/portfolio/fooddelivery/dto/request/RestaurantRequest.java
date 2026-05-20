package com.portfolio.fooddelivery.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class RestaurantRequest {

    @NotBlank
    private String name;

    private String description;

    @NotBlank
    private String address;

    @NotBlank
    private String cuisineType;

    private String imageUrl;

    @Valid
    private OperatingHoursRequest operatingHours;
}
