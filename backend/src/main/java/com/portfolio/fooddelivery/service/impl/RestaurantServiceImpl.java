package com.portfolio.fooddelivery.service.impl;

import com.portfolio.fooddelivery.dto.request.MenuItemRequest;
import com.portfolio.fooddelivery.dto.request.OperatingHoursRequest;
import com.portfolio.fooddelivery.dto.request.RestaurantRequest;
import com.portfolio.fooddelivery.dto.response.RestaurantResponse;
import com.portfolio.fooddelivery.exception.ResourceNotFoundException;
import com.portfolio.fooddelivery.exception.UnauthorizedActionException;
import com.portfolio.fooddelivery.mapper.RestaurantMapper;
import com.portfolio.fooddelivery.model.MenuItem;
import com.portfolio.fooddelivery.model.OperatingHours;
import com.portfolio.fooddelivery.model.Restaurant;
import com.portfolio.fooddelivery.model.User;
import com.portfolio.fooddelivery.model.enums.Role;
import com.portfolio.fooddelivery.repository.RestaurantRepository;
import com.portfolio.fooddelivery.repository.UserRepository;
import com.portfolio.fooddelivery.service.RestaurantService;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class RestaurantServiceImpl implements RestaurantService {

    private final RestaurantRepository restaurantRepository;
    private final UserRepository userRepository;

    public RestaurantServiceImpl(RestaurantRepository restaurantRepository, UserRepository userRepository) {
        this.restaurantRepository = restaurantRepository;
        this.userRepository = userRepository;
    }

    @Override
    public RestaurantResponse createRestaurant(RestaurantRequest request, String currentUserEmail) {
        User currentUser = getCurrentUser(currentUserEmail);
        ensureOwnerOrAdminRole(currentUser);

        Restaurant restaurant = Restaurant.builder()
                .ownerId(currentUser.getId())
                .name(request.getName())
                .description(request.getDescription())
                .address(request.getAddress())
                .cuisineType(request.getCuisineType())
                .imageUrl(request.getImageUrl())
                .operatingHours(toOperatingHours(request.getOperatingHours()))
                .isActive(true)
                .build();

        return RestaurantMapper.toResponse(restaurantRepository.save(restaurant));
    }

    @Override
    public RestaurantResponse updateRestaurant(String restaurantId, RestaurantRequest request, String currentUserEmail) {
        User currentUser = getCurrentUser(currentUserEmail);
        Restaurant restaurant = getRestaurantOrThrow(restaurantId);
        ensureRestaurantOwnerOrAdmin(restaurant, currentUser);

        restaurant.setName(request.getName());
        restaurant.setDescription(request.getDescription());
        restaurant.setAddress(request.getAddress());
        restaurant.setCuisineType(request.getCuisineType());
        restaurant.setImageUrl(request.getImageUrl());
        restaurant.setOperatingHours(toOperatingHours(request.getOperatingHours()));

        return RestaurantMapper.toResponse(restaurantRepository.save(restaurant));
    }

    @Override
    public RestaurantResponse getRestaurantById(String restaurantId) {
        return RestaurantMapper.toResponse(getRestaurantOrThrow(restaurantId));
    }

    @Override
    public List<RestaurantResponse> getActiveRestaurants() {
        return restaurantRepository.findByIsActiveTrue().stream()
                .map(RestaurantMapper::toResponse)
                .toList();
    }

    @Override
    public List<RestaurantResponse> getRestaurantsByOwner(String currentUserEmail) {
        User currentUser = getCurrentUser(currentUserEmail);
        ensureOwnerOrAdminRole(currentUser);

        return restaurantRepository.findByOwnerId(currentUser.getId()).stream()
                .map(RestaurantMapper::toResponse)
                .toList();
    }

    @Override
    public RestaurantResponse addMenuItem(String restaurantId, MenuItemRequest request, String currentUserEmail) {
        User currentUser = getCurrentUser(currentUserEmail);
        Restaurant restaurant = getRestaurantOrThrow(restaurantId);
        ensureRestaurantOwnerOrAdmin(restaurant, currentUser);

        restaurant.getMenu().add(MenuItem.builder()
                .id(UUID.randomUUID().toString())
                .name(request.getName())
                .description(request.getDescription())
                .price(request.getPrice())
                .imageUrl(request.getImageUrl())
                .category(request.getCategory())
                .available(request.isAvailable())
                .build());

        return RestaurantMapper.toResponse(restaurantRepository.save(restaurant));
    }

    @Override
    public RestaurantResponse updateMenuItem(
            String restaurantId,
            String menuItemId,
            MenuItemRequest request,
            String currentUserEmail
    ) {
        User currentUser = getCurrentUser(currentUserEmail);
        Restaurant restaurant = getRestaurantOrThrow(restaurantId);
        ensureRestaurantOwnerOrAdmin(restaurant, currentUser);

        MenuItem menuItem = getMenuItemOrThrow(restaurant, menuItemId);
        menuItem.setName(request.getName());
        menuItem.setDescription(request.getDescription());
        menuItem.setPrice(request.getPrice());
        menuItem.setImageUrl(request.getImageUrl());
        menuItem.setCategory(request.getCategory());
        menuItem.setAvailable(request.isAvailable());

        return RestaurantMapper.toResponse(restaurantRepository.save(restaurant));
    }

    @Override
    public RestaurantResponse deleteMenuItem(String restaurantId, String menuItemId, String currentUserEmail) {
        User currentUser = getCurrentUser(currentUserEmail);
        Restaurant restaurant = getRestaurantOrThrow(restaurantId);
        ensureRestaurantOwnerOrAdmin(restaurant, currentUser);

        boolean removed = restaurant.getMenu().removeIf(menuItem -> menuItemId.equals(menuItem.getId()));

        if (!removed) {
            throw new ResourceNotFoundException("Menu item not found with id: " + menuItemId);
        }

        return RestaurantMapper.toResponse(restaurantRepository.save(restaurant));
    }

    private User getCurrentUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));
    }

    private Restaurant getRestaurantOrThrow(String restaurantId) {
        return restaurantRepository.findById(restaurantId)
                .orElseThrow(() -> new ResourceNotFoundException("Restaurant not found with id: " + restaurantId));
    }

    private MenuItem getMenuItemOrThrow(Restaurant restaurant, String menuItemId) {
        return restaurant.getMenu().stream()
                .filter(menuItem -> menuItemId.equals(menuItem.getId()))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Menu item not found with id: " + menuItemId));
    }

    private void ensureOwnerOrAdminRole(User user) {
        if (!user.getRoles().contains(Role.ROLE_OWNER) && !user.getRoles().contains(Role.ROLE_ADMIN)) {
            throw new UnauthorizedActionException("Only restaurant owners or admins can manage restaurants");
        }
    }

    private void ensureRestaurantOwnerOrAdmin(Restaurant restaurant, User user) {
        boolean admin = user.getRoles().contains(Role.ROLE_ADMIN);
        boolean owner = user.getId().equals(restaurant.getOwnerId());

        if (!admin && !owner) {
            throw new UnauthorizedActionException("You are not allowed to manage this restaurant");
        }
    }

    private OperatingHours toOperatingHours(OperatingHoursRequest request) {
        if (request == null) {
            return null;
        }

        return OperatingHours.builder()
                .open(request.getOpen())
                .close(request.getClose())
                .build();
    }
}
