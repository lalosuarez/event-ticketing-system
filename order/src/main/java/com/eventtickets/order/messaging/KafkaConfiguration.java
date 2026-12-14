package com.eventtickets.order.messaging;

import com.eventtickets.messaging.Event;
import org.apache.kafka.common.serialization.StringSerializer;
import org.springframework.boot.kafka.autoconfigure.KafkaProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.core.*;
import org.springframework.kafka.support.converter.JacksonJsonMessageConverter;
import org.springframework.kafka.support.converter.RecordMessageConverter;
import org.springframework.kafka.support.serializer.JacksonJsonSerializer;
import tools.jackson.databind.json.JsonMapper;

import java.util.Map;

@Configuration
class KafkaConfiguration {

    private final KafkaProperties kafkaProperties;

    // Spring auto-injects your application.properties settings here
    KafkaConfiguration(KafkaProperties kafkaProperties) {
        this.kafkaProperties = kafkaProperties;
    }

    @Bean
    ProducerFactory<String, Event> producerFactory() {
        // Automatically imports your bootstrap-servers, serializers, and custom keys
        Map<String, Object> configProps = kafkaProperties.buildProducerProperties();

        // It defaults to ISO-8601 text dates natively without extra flags or modules.
        JsonMapper mapper = JsonMapper.builder().build();

        // Hand over the configuration map AND our custom date-aware serializer
        return new DefaultKafkaProducerFactory<>(
                configProps,
                new StringSerializer(),
                new JacksonJsonSerializer<>(mapper)
        );
    }

    @Bean
    KafkaTemplate<String, Event> kafkaTemplate() {
        return new KafkaTemplate<>(producerFactory());
    }

    /**
     * Used to serialize usnig StringDeserializer
     * defined on prop spring.kafka.consumer.properties.spring.deserializer.value.delegate.class
     */
    @Bean
    public RecordMessageConverter jsonMessageConverter(JsonMapper jsonMapper) {
        return new JacksonJsonMessageConverter(jsonMapper);
    }
}
