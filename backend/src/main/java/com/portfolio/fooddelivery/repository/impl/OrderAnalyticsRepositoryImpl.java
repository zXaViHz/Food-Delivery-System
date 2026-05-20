package com.portfolio.fooddelivery.repository.impl;

import com.portfolio.fooddelivery.dto.response.DailyRevenueDTO;
import com.portfolio.fooddelivery.dto.response.RevenueStatsDTO;
import com.portfolio.fooddelivery.model.Order;
import com.portfolio.fooddelivery.model.enums.OrderStatus;
import com.portfolio.fooddelivery.repository.OrderAnalyticsRepository;
import org.bson.Document;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.aggregation.Aggregation;
import org.springframework.data.mongodb.core.aggregation.AggregationResults;
import org.springframework.data.mongodb.core.aggregation.ConditionalOperators;
import org.springframework.data.mongodb.core.aggregation.DateOperators;
import org.springframework.data.mongodb.core.aggregation.GroupOperation;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;

@Repository
public class OrderAnalyticsRepositoryImpl implements OrderAnalyticsRepository {

    private static final String TIMEZONE = "Asia/Ho_Chi_Minh";

    private final MongoTemplate mongoTemplate;

    public OrderAnalyticsRepositoryImpl(MongoTemplate mongoTemplate) {
        this.mongoTemplate = mongoTemplate;
    }

    @Override
    public RevenueStatsDTO getRevenueStatsByRestaurantId(String restaurantId) {
        GroupOperation group = Aggregation.group("restaurantId")
                .sum(ConditionalOperators.when(Criteria.where("status").is(OrderStatus.DELIVERED))
                        .thenValueOf("totalAmount")
                        .otherwise(0))
                .as("totalRevenue")
                .sum(ConditionalOperators.when(Criteria.where("status").is(OrderStatus.DELIVERED))
                        .then(1)
                        .otherwise(0))
                .as("totalOrders")
                .sum(ConditionalOperators.when(Criteria.where("status").is(OrderStatus.CANCELLED))
                        .then(1)
                        .otherwise(0))
                .as("totalCancelledOrders");

        Aggregation aggregation = Aggregation.newAggregation(
                Aggregation.match(Criteria.where("restaurantId").is(restaurantId)
                        .and("status").in(OrderStatus.DELIVERED, OrderStatus.CANCELLED)),
                group,
                Aggregation.project("totalRevenue", "totalOrders", "totalCancelledOrders")
                        .andExclude("_id")
        );

        AggregationResults<Document> results = mongoTemplate.aggregate(aggregation, "orders", Document.class);
        Document document = results.getUniqueMappedResult();

        if (document == null) {
            return RevenueStatsDTO.builder()
                    .totalRevenue(0)
                    .totalOrders(0)
                    .totalCancelledOrders(0)
                    .successRate(0)
                    .build();
        }

        long totalOrders = numberAsLong(document.get("totalOrders"));
        long totalCancelledOrders = numberAsLong(document.get("totalCancelledOrders"));
        long totalFinishedOrders = totalOrders + totalCancelledOrders;
        double successRate = totalFinishedOrders == 0 ? 0 : (totalOrders * 100.0) / totalFinishedOrders;

        return RevenueStatsDTO.builder()
                .totalRevenue(numberAsLong(document.get("totalRevenue")))
                .totalOrders(totalOrders)
                .totalCancelledOrders(totalCancelledOrders)
                .successRate(Math.round(successRate * 100.0) / 100.0)
                .build();
    }

    @Override
    public List<DailyRevenueDTO> getDailyRevenueByRestaurantId(String restaurantId, Instant from, Instant to) {
        Aggregation aggregation = Aggregation.newAggregation(
                Aggregation.match(Criteria.where("restaurantId").is(restaurantId)
                        .and("status").is(OrderStatus.DELIVERED)
                        .and("createdAt").gte(from).lte(to)),
                Aggregation.project("totalAmount")
                        .and(DateOperators.dateOf("createdAt")
                                .withTimezone(DateOperators.Timezone.valueOf(TIMEZONE))
                                .toString("%Y-%m-%d"))
                        .as("date"),
                Aggregation.group("date")
                        .sum("totalAmount").as("revenue")
                        .count().as("orderCount"),
                Aggregation.project("revenue", "orderCount")
                        .and("_id").as("date")
                        .andExclude("_id"),
                Aggregation.sort(Sort.Direction.ASC, "date")
        );

        return mongoTemplate.aggregate(aggregation, Order.class, DailyRevenueDTO.class)
                .getMappedResults();
    }

    private long numberAsLong(Object value) {
        if (value instanceof Number number) {
            return number.longValue();
        }
        return 0;
    }
}
