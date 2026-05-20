package com.portfolio.fooddelivery.service;

import com.portfolio.fooddelivery.dto.request.MenuItemRequest;
import com.portfolio.fooddelivery.dto.request.RestaurantRequest;
import com.portfolio.fooddelivery.dto.response.RestaurantResponse;

import java.util.List;

public interface RestaurantService {

    RestaurantResponse createRestaurant(RestaurantRequest request, String currentUserEmail);

    RestaurantResponse updateRestaurant(String restaurantId, RestaurantRequest request, String currentUserEmail);

    RestaurantResponse getRestaurantById(String restaurantId);

    List<RestaurantResponse> getActiveRestaurants();

    List<RestaurantResponse> getRestaurantsByOwner(String currentUserEmail);

    RestaurantResponse addMenuItem(String restaurantId, MenuItemRequest request, String currentUserEmail);

    RestaurantResponse updateMenuItem(String restaurantId, String menuItemId, MenuItemRequest request, String currentUserEmail);

    RestaurantResponse deleteMenuItem(String restaurantId, String menuItemId, String currentUserEmail);
}
