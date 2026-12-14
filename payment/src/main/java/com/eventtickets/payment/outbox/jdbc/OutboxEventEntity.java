package com.eventtickets.payment.outbox.jdbc;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Table;
import tools.jackson.databind.JsonNode;

import java.time.OffsetDateTime;
import java.util.UUID;

@Table(schema = "payment", name = "outbox_event")
public record OutboxEventEntity(
        @Id
        UUID id,
        String aggregateType,
        String aggregateId,
        String eventType,
        String destination,
        JsonNode payload,
        OffsetDateTime createdAt) {

    public OutboxEventEntity(String aggregateType, String aggregateId, String eventType,
                             String destination, JsonNode payload) {
        this(null, aggregateType, aggregateId, eventType, destination, payload, OffsetDateTime.now());
    }
}
