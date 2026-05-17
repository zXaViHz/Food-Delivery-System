package com.portfolio.fooddelivery.mapper;

import com.portfolio.fooddelivery.dto.response.RestaurantResponse;
import com.portfolio.fooddelivery.model.Restaurant;

public final class RestaurantMapper {

    private RestaurantMapper() {
    }

    public static RestaurantResponse toResponse(Restaurant restaurant) {
        return RestaurantResponse.builder()
                .id(restaurant.getId())
                .name(restaurant.getName())
                .slug(restaurant.getSlug())
                .description(restaurant.getDescription())
                .open(restaurant.isOpen())
                .build();
    }
}
