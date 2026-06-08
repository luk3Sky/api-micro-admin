package com.example.dataservice;

import com.example.dataservice.config.AsyncSyncConfiguration;
import com.example.dataservice.config.EmbeddedSQL;
import com.example.dataservice.config.JacksonConfiguration;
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
        DataServiceApp.class,
        JacksonConfiguration.class,
        AsyncSyncConfiguration.class,
        com.example.dataservice.config.JacksonHibernateConfiguration.class,
    }
)
@EmbeddedSQL
public @interface IntegrationTest {}
