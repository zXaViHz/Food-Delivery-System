package com.portfolio.fooddelivery.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class MenuItemRequest {

    @NotBlank
    private String name;

    private String description;

    @Min(0)
    private long price;

    private String imageUrl;

    @NotBlank
    private String category;

    private boolean available = true;
}
