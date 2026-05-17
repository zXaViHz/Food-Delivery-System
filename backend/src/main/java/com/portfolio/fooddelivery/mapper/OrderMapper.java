package com.portfolio.fooddelivery.mapper;

import com.portfolio.fooddelivery.dto.response.OrderResponse;
import com.portfolio.fooddelivery.model.Order;

public final class OrderMapper {

    private OrderMapper() {
    }

    public static OrderResponse toResponse(Order order) {
        return OrderResponse.builder()
                .id(order.getId())
                .orderCode(order.getOrderCode())
                .status(order.getStatus())
                .grandTotal(order.getGrandTotal())
                .build();
    }
}
