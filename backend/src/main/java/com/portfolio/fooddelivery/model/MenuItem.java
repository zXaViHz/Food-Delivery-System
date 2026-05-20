package com.portfolio.fooddelivery.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MenuItem {

    private String id;
    private String name;
    private String description;
    private long price;
    private String imageUrl;
    private String category;

    @Builder.Default
    private boolean available = true;
}
