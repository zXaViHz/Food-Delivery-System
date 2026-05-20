package com.portfolio.fooddelivery.dto.response;

import com.portfolio.fooddelivery.model.OrderItem;
import com.portfolio.fooddelivery.model.enums.OrderStatus;
import lombok.Builder;
import lombok.Data;

import java.time.Instant;
import java.util.List;

@Data
@Builder
public class OrderResponse {

    private String id;
    private String customerId;
    private String restaurantId;
    private List<OrderItem> items;
    private long totalAmount;
    private String deliveryAddress;
    private OrderStatus status;
    private String driverId;
    private Instant createdAt;
    private Instant updatedAt;
}
