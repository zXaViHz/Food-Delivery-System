package com.portfolio.fooddelivery.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import lombok.Data;

import java.util.List;

@Data
public class CreateOrderRequest {

    @NotBlank
    private String restaurantId;

    @NotBlank
    private String deliveryAddress;

    @Valid
    @NotEmpty
    private List<OrderItemRequest> items;

    @Data
    public static class OrderItemRequest {

        @NotBlank
        private String menuItemId;

        @Min(1)
        private int quantity;
    }
}
