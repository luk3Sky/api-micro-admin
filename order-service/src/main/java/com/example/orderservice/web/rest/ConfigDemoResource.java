package com.example.orderservice.web.rest;

import com.example.orderservice.config.AppConfig;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/config-demo")
public class ConfigDemoResource {

    @Value("${spring.application.name}")
    private String serviceName;

    private final AppConfig appConfig;

    public ConfigDemoResource(AppConfig appConfig) {
        this.appConfig = appConfig;
    }

    @GetMapping
    public Map<String, Object> current() {
        return Map.of(
            "service", serviceName,
            "maxOrderItems", appConfig.getMaxOrderItems(),
            "discountRate", appConfig.getDiscountRate()
        );
    }
}
