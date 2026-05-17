package com.portfolio.fooddelivery.dto.response;

import com.portfolio.fooddelivery.model.enums.OrderStatus;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class OrderResponse {

    private String id;
    private String orderCode;
    private OrderStatus status;
    private long grandTotal;
}
