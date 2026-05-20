package com.portfolio.fooddelivery.dto.response;

import com.portfolio.fooddelivery.model.MenuItem;
import com.portfolio.fooddelivery.model.OperatingHours;
import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class RestaurantResponse {

    private String id;
    private String ownerId;
    private String name;
    private String description;
    private String address;
    private String cuisineType;
    private String imageUrl;
    private double rating;
    private boolean active;
    private OperatingHours operatingHours;
    private List<MenuItem> menu;
}
