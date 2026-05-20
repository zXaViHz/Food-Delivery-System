package com.portfolio.fooddelivery.repository;

import com.portfolio.fooddelivery.model.Restaurant;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface RestaurantRepository extends MongoRepository<Restaurant, String> {

    List<Restaurant> findByOwnerId(String ownerId);

    List<Restaurant> findByIsActiveTrue();
}
