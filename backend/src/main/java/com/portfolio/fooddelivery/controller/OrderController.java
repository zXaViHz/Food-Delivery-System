package com.portfolio.fooddelivery.controller;

import com.portfolio.fooddelivery.dto.request.CreateOrderRequest;
import com.portfolio.fooddelivery.dto.response.OrderResponse;
import com.portfolio.fooddelivery.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@PreAuthorize("hasRole('CUSTOMER')")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    public OrderResponse createOrder(
            @Valid @RequestBody CreateOrderRequest request,
            Authentication authentication
    ) {
        return orderService.createOrder(request, authentication.getName());
    }

    @GetMapping
    public List<OrderResponse> getCustomerOrders(Authentication authentication) {
        return orderService.getCustomerOrders(authentication.getName());
    }
}
