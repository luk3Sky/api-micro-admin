package com.example.orderservice;

import com.example.orderservice.config.AsyncSyncConfiguration;
import com.example.orderservice.config.EmbeddedSQL;
import com.example.orderservice.config.JacksonConfiguration;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;
import org.springframework.boot.test.context.SpringBootTest;

/**
 * Base composite annotation for integration tests.
 */
@Target(ElementType.TYPE)
@Retention(RetentionPolicy.RUNTIME)
@SpringBootTest(
    classes = {
        OrderServiceApp.class,
        JacksonConfiguration.class,
        AsyncSyncConfiguration.class,
        com.example.orderservice.config.JacksonHibernateConfiguration.class,
    }
)
@EmbeddedSQL
public @interface IntegrationTest {}
