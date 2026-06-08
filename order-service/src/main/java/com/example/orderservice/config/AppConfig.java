package com.example.orderservice.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.context.config.annotation.RefreshScope;
import org.springframework.context.annotation.Configuration;

/**
 * Consul-backed configuration bean for order-service.
 */
@Configuration
@RefreshScope
public class AppConfig {

    @Value("${app.max-order-items:50}")
    private int maxOrderItems;

    @Value("${app.discount-rate:0.10}")
    private double discountRate;

    public int getMaxOrderItems() {
        return maxOrderItems;
    }

    public double getDiscountRate() {
        return discountRate;
    }
}
