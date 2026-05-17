package com.portfolio.fooddelivery.dto.response;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class RestaurantResponse {

    private String id;
    private String name;
    private String slug;
    private String description;
    private boolean open;
}
