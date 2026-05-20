package com.portfolio.fooddelivery.dto.response;

import com.portfolio.fooddelivery.model.enums.OrderStatus;
import lombok.Builder;
import lombok.Data;

import java.time.Instant;

@Data
@Builder
public class OrderStatusEvent {

    private String orderId;
    private OrderStatus status;
    private String message;
    private Instant occurredAt;
}
