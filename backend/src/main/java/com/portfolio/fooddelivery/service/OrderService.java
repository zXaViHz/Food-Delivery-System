package com.portfolio.fooddelivery.service;

import com.portfolio.fooddelivery.dto.request.CreateOrderRequest;
import com.portfolio.fooddelivery.dto.response.OrderResponse;
import com.portfolio.fooddelivery.model.enums.OrderStatus;

import java.util.List;

public interface OrderService {

    OrderResponse createOrder(CreateOrderRequest request, String currentUserEmail);

    List<OrderResponse> getCustomerOrders(String currentUserEmail);

    List<OrderResponse> getOwnerOrders(String currentOwnerEmail);

    List<OrderResponse> getReadyForPickupOrders();

    OrderResponse updateOrderStatusByOwner(String orderId, OrderStatus targetStatus, String currentOwnerEmail);

    OrderResponse driverAcceptOrder(String orderId, String currentDriverEmail);

    OrderResponse driverUpdateStatus(String orderId, OrderStatus targetStatus, String currentDriverEmail);
}
