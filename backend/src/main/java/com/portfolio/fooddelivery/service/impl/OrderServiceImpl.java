package com.portfolio.fooddelivery.service.impl;

import com.portfolio.fooddelivery.dto.request.CreateOrderRequest;
import com.portfolio.fooddelivery.dto.response.OrderResponse;
import com.portfolio.fooddelivery.dto.response.OrderStatusEvent;
import com.portfolio.fooddelivery.exception.ApiException;
import com.portfolio.fooddelivery.exception.ResourceNotFoundException;
import com.portfolio.fooddelivery.exception.UnauthorizedActionException;
import com.portfolio.fooddelivery.mapper.OrderMapper;
import com.portfolio.fooddelivery.model.MenuItem;
import com.portfolio.fooddelivery.model.Order;
import com.portfolio.fooddelivery.model.OrderItem;
import com.portfolio.fooddelivery.model.Restaurant;
import com.portfolio.fooddelivery.model.User;
import com.portfolio.fooddelivery.model.enums.OrderStatus;
import com.portfolio.fooddelivery.model.enums.Role;
import com.portfolio.fooddelivery.repository.OrderRepository;
import com.portfolio.fooddelivery.repository.RestaurantRepository;
import com.portfolio.fooddelivery.repository.UserRepository;
import com.portfolio.fooddelivery.service.OrderService;
import org.springframework.data.mongodb.core.FindAndModifyOptions;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;

@Service
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final RestaurantRepository restaurantRepository;
    private final UserRepository userRepository;
    private final MongoTemplate mongoTemplate;
    private final SimpMessagingTemplate messagingTemplate;

    public OrderServiceImpl(
            OrderRepository orderRepository,
            RestaurantRepository restaurantRepository,
            UserRepository userRepository,
            MongoTemplate mongoTemplate,
            SimpMessagingTemplate messagingTemplate
    ) {
        this.orderRepository = orderRepository;
        this.restaurantRepository = restaurantRepository;
        this.userRepository = userRepository;
        this.mongoTemplate = mongoTemplate;
        this.messagingTemplate = messagingTemplate;
    }

    @Override
    public OrderResponse createOrder(CreateOrderRequest request, String currentUserEmail) {
        User customer = getCurrentUser(currentUserEmail);
        Restaurant restaurant = restaurantRepository.findById(request.getRestaurantId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Restaurant not found with id: " + request.getRestaurantId()
                ));

        if (!restaurant.isActive()) {
            throw new ApiException("Restaurant is not active");
        }

        List<OrderItem> orderItems = request.getItems().stream()
                .map(itemRequest -> toOrderItem(restaurant, itemRequest))
                .toList();

        long totalAmount = orderItems.stream()
                .mapToLong(item -> item.getPrice() * item.getQuantity())
                .sum();

        Order order = Order.builder()
                .customerId(customer.getId())
                .restaurantId(restaurant.getId())
                .items(orderItems)
                .totalAmount(totalAmount)
                .deliveryAddress(request.getDeliveryAddress())
                .status(OrderStatus.PENDING)
                .build();

        return OrderMapper.toResponse(orderRepository.save(order));
    }

    @Override
    public List<OrderResponse> getCustomerOrders(String currentUserEmail) {
        User customer = getCurrentUser(currentUserEmail);

        return orderRepository.findByCustomerIdOrderByCreatedAtDesc(customer.getId()).stream()
                .map(OrderMapper::toResponse)
                .toList();
    }

    @Override
    public List<OrderResponse> getOwnerOrders(String currentOwnerEmail) {
        User owner = getCurrentUser(currentOwnerEmail);

        if (owner.getRoles().contains(Role.ROLE_ADMIN)) {
            return orderRepository.findAll().stream()
                    .map(OrderMapper::toResponse)
                    .toList();
        }

        List<String> restaurantIds = restaurantRepository.findByOwnerId(owner.getId()).stream()
                .map(Restaurant::getId)
                .toList();

        return restaurantIds.stream()
                .flatMap(restaurantId -> orderRepository.findByRestaurantIdOrderByCreatedAtDesc(restaurantId).stream())
                .map(OrderMapper::toResponse)
                .toList();
    }

    @Override
    public List<OrderResponse> getReadyForPickupOrders() {
        return orderRepository.findByStatusOrderByCreatedAtDesc(OrderStatus.READY_FOR_PICKUP).stream()
                .map(OrderMapper::toResponse)
                .toList();
    }

    @Override
    public OrderResponse updateOrderStatusByOwner(String orderId, OrderStatus targetStatus, String currentOwnerEmail) {
        User owner = getCurrentUser(currentOwnerEmail);
        Order order = getOrderOrThrow(orderId);
        Restaurant restaurant = getRestaurantOrThrow(order.getRestaurantId());
        ensureRestaurantOwnerOrAdmin(restaurant, owner);
        ensureOwnerTransition(order.getStatus(), targetStatus);

        order.setStatus(targetStatus);
        Order savedOrder = orderRepository.save(order);
        publishOrderStatusEvent(savedOrder, "Order status updated by restaurant");
        return OrderMapper.toResponse(savedOrder);
    }

    @Override
    public OrderResponse driverAcceptOrder(String orderId, String currentDriverEmail) {
        User driver = getCurrentUser(currentDriverEmail);
        ensureDriverRole(driver);

        Query query = new Query(Criteria.where("_id").is(orderId).and("status").is(OrderStatus.READY_FOR_PICKUP));
        Update update = new Update()
                .set("status", OrderStatus.DELIVERING)
                .set("driverId", driver.getId())
                .set("updatedAt", Instant.now());

        Order updatedOrder = mongoTemplate.findAndModify(
                query,
                update,
                FindAndModifyOptions.options().returnNew(true),
                Order.class
        );

        if (updatedOrder == null) {
            Order currentOrder = getOrderOrThrow(orderId);
            throw new ApiException("Order cannot be accepted because current status is " + currentOrder.getStatus());
        }

        publishOrderStatusEvent(updatedOrder, "Driver accepted the order");
        return OrderMapper.toResponse(updatedOrder);
    }

    @Override
    public OrderResponse driverUpdateStatus(String orderId, OrderStatus targetStatus, String currentDriverEmail) {
        User driver = getCurrentUser(currentDriverEmail);
        ensureDriverRole(driver);

        Order order = getOrderOrThrow(orderId);

        if (!driver.getId().equals(order.getDriverId())) {
            throw new UnauthorizedActionException("This order is not assigned to the current driver");
        }

        if (order.getStatus() != OrderStatus.DELIVERING || targetStatus != OrderStatus.DELIVERED) {
            throw new ApiException("Driver can only update order status from DELIVERING to DELIVERED");
        }

        order.setStatus(OrderStatus.DELIVERED);
        Order savedOrder = orderRepository.save(order);
        publishOrderStatusEvent(savedOrder, "Order delivered successfully");
        return OrderMapper.toResponse(savedOrder);
    }

    private User getCurrentUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));
    }

    private Order getOrderOrThrow(String orderId) {
        return orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));
    }

    private Restaurant getRestaurantOrThrow(String restaurantId) {
        return restaurantRepository.findById(restaurantId)
                .orElseThrow(() -> new ResourceNotFoundException("Restaurant not found with id: " + restaurantId));
    }

    private OrderItem toOrderItem(Restaurant restaurant, CreateOrderRequest.OrderItemRequest itemRequest) {
        MenuItem menuItem = restaurant.getMenu().stream()
                .filter(item -> itemRequest.getMenuItemId().equals(item.getId()))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Menu item not found with id: " + itemRequest.getMenuItemId()
                ));

        if (!menuItem.isAvailable()) {
            throw new ApiException("Menu item is not available: " + menuItem.getName());
        }

        return OrderItem.builder()
                .menuItemId(menuItem.getId())
                .name(menuItem.getName())
                .price(menuItem.getPrice())
                .quantity(itemRequest.getQuantity())
                .build();
    }

    private void ensureRestaurantOwnerOrAdmin(Restaurant restaurant, User user) {
        boolean admin = user.getRoles().contains(Role.ROLE_ADMIN);
        boolean owner = user.getId().equals(restaurant.getOwnerId());

        if (!admin && !owner) {
            throw new UnauthorizedActionException("You are not allowed to update this restaurant order");
        }
    }

    private void ensureDriverRole(User user) {
        if (!user.getRoles().contains(Role.ROLE_DRIVER) && !user.getRoles().contains(Role.ROLE_ADMIN)) {
            throw new UnauthorizedActionException("Only drivers can update delivery status");
        }
    }

    private void ensureOwnerTransition(OrderStatus currentStatus, OrderStatus targetStatus) {
        boolean validTransition =
                currentStatus == OrderStatus.PENDING && targetStatus == OrderStatus.ACCEPTED
                        || currentStatus == OrderStatus.ACCEPTED && targetStatus == OrderStatus.PREPARING
                        || currentStatus == OrderStatus.PREPARING && targetStatus == OrderStatus.READY_FOR_PICKUP;

        if (!validTransition) {
            throw new ApiException("Invalid owner status transition from " + currentStatus + " to " + targetStatus);
        }
    }

    private void publishOrderStatusEvent(Order order, String message) {
        OrderStatusEvent event = OrderStatusEvent.builder()
                .orderId(order.getId())
                .status(order.getStatus())
                .message(message)
                .occurredAt(Instant.now())
                .build();

        messagingTemplate.convertAndSend("/topic/orders/" + order.getId(), event);
        messagingTemplate.convertAndSend("/topic/delivery-pool", event);
    }
}
