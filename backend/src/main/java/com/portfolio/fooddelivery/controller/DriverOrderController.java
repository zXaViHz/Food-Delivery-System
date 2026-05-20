package com.portfolio.fooddelivery.controller;

import com.portfolio.fooddelivery.dto.request.UpdateOrderStatusRequest;
import com.portfolio.fooddelivery.dto.response.OrderResponse;
import com.portfolio.fooddelivery.model.enums.OrderStatus;
import com.portfolio.fooddelivery.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/driver/orders")
@PreAuthorize("hasRole('DRIVER') or hasRole('ADMIN')")
public class DriverOrderController {

    private final OrderService orderService;

    public DriverOrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @GetMapping("/available")
    public java.util.List<OrderResponse> getAvailableOrders() {
        return orderService.getReadyForPickupOrders();
    }

    @PostMapping("/{orderId}/accept")
    public OrderResponse acceptOrder(
            @PathVariable String orderId,
            Authentication authentication
    ) {
        return orderService.driverAcceptOrder(orderId, authentication.getName());
    }

    @PatchMapping("/{orderId}/status")
    public OrderResponse updateDeliveryStatus(
            @PathVariable String orderId,
            @Valid @RequestBody UpdateOrderStatusRequest request,
            Authentication authentication
    ) {
        return orderService.driverUpdateStatus(
                orderId,
                OrderStatus.valueOf(request.getStatus()),
                authentication.getName()
        );
    }
}
