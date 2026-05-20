package com.portfolio.fooddelivery.model;

import com.portfolio.fooddelivery.model.enums.OrderStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "orders")
public class Order {

    @Id
    private String id;

    private String customerId;
    private String restaurantId;

    @Builder.Default
    private List<OrderItem> items = new ArrayList<>();

    private long totalAmount;
    private String deliveryAddress;

    @Builder.Default
    private OrderStatus status = OrderStatus.PENDING;

    private String driverId;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;
}
