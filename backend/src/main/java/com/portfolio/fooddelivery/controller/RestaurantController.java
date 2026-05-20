package com.portfolio.fooddelivery.controller;

import com.portfolio.fooddelivery.dto.request.MenuItemRequest;
import com.portfolio.fooddelivery.dto.request.RestaurantRequest;
import com.portfolio.fooddelivery.dto.response.RestaurantResponse;
import com.portfolio.fooddelivery.service.RestaurantService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestBody;

import java.util.List;

@RestController
@RequestMapping("/api/restaurants")
public class RestaurantController {

    private final RestaurantService restaurantService;

    public RestaurantController(RestaurantService restaurantService) {
        this.restaurantService = restaurantService;
    }

    @GetMapping
    public List<RestaurantResponse> getActiveRestaurants() {
        return restaurantService.getActiveRestaurants();
    }

    @GetMapping("/{restaurantId}")
    public RestaurantResponse getRestaurantById(@PathVariable String restaurantId) {
        return restaurantService.getRestaurantById(restaurantId);
    }

    @PostMapping
    @PreAuthorize("hasRole('OWNER') or hasRole('ADMIN')")
    public RestaurantResponse createRestaurant(
            @Valid @RequestBody RestaurantRequest request,
            Authentication authentication
    ) {
        return restaurantService.createRestaurant(request, authentication.getName());
    }

    @PutMapping("/{restaurantId}")
    @PreAuthorize("hasRole('OWNER') or hasRole('ADMIN')")
    public RestaurantResponse updateRestaurant(
            @PathVariable String restaurantId,
            @Valid @RequestBody RestaurantRequest request,
            Authentication authentication
    ) {
        return restaurantService.updateRestaurant(restaurantId, request, authentication.getName());
    }

    @GetMapping("/owner/me")
    @PreAuthorize("hasRole('OWNER') or hasRole('ADMIN')")
    public List<RestaurantResponse> getMyRestaurants(Authentication authentication) {
        return restaurantService.getRestaurantsByOwner(authentication.getName());
    }

    @PostMapping("/{restaurantId}/menu")
    @PreAuthorize("hasRole('OWNER') or hasRole('ADMIN')")
    public RestaurantResponse addMenuItem(
            @PathVariable String restaurantId,
            @Valid @RequestBody MenuItemRequest request,
            Authentication authentication
    ) {
        return restaurantService.addMenuItem(restaurantId, request, authentication.getName());
    }

    @PutMapping("/{restaurantId}/menu/{menuItemId}")
    @PreAuthorize("hasRole('OWNER') or hasRole('ADMIN')")
    public RestaurantResponse updateMenuItem(
            @PathVariable String restaurantId,
            @PathVariable String menuItemId,
            @Valid @RequestBody MenuItemRequest request,
            Authentication authentication
    ) {
        return restaurantService.updateMenuItem(restaurantId, menuItemId, request, authentication.getName());
    }

    @DeleteMapping("/{restaurantId}/menu/{menuItemId}")
    @PreAuthorize("hasRole('OWNER') or hasRole('ADMIN')")
    public RestaurantResponse deleteMenuItem(
            @PathVariable String restaurantId,
            @PathVariable String menuItemId,
            Authentication authentication
    ) {
        return restaurantService.deleteMenuItem(restaurantId, menuItemId, authentication.getName());
    }
}
