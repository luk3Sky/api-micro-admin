package com.example.dataservice.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.context.config.annotation.RefreshScope;
import org.springframework.context.annotation.Configuration;

/**
 * Consul-backed configuration bean for data-service.
 */
@Configuration
@RefreshScope
public class AppConfig {

    @Value("${app.feature-flag:false}")
    private boolean featureFlag;

    @Value("${app.page-size:10}")
    private int pageSize;

    public boolean isFeatureFlag() {
        return featureFlag;
    }

    public int getPageSize() {
        return pageSize;
    }
}
