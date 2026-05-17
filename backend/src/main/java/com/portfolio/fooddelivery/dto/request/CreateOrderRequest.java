package com.portfolio.fooddelivery.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CreateOrderRequest {

    @NotBlank
    private String restaurantId;

    @NotBlank
    private String paymentMethod;

    private String customerNote;
}
