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
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/owner/orders")
@PreAuthorize("hasRole('OWNER') or hasRole('ADMIN')")
public class OwnerOrderController {

    private final OrderService orderService;

    public OwnerOrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @GetMapping
    public java.util.List<OrderResponse> getOwnerOrders(Authentication authentication) {
        return orderService.getOwnerOrders(authentication.getName());
    }

    @PatchMapping("/{orderId}/status")
    public OrderResponse updateOrderStatus(
            @PathVariable String orderId,
            @Valid @RequestBody UpdateOrderStatusRequest request,
            Authentication authentication
    ) {
        return orderService.updateOrderStatusByOwner(
                orderId,
                OrderStatus.valueOf(request.getStatus()),
                authentication.getName()
        );
    }
}
