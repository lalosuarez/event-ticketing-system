package com.eventtickets.payment.outbox.jdbc;

import org.springframework.data.repository.ListCrudRepository;

import java.util.UUID;

public interface OutboxEventRepository extends ListCrudRepository<OutboxEventEntity, UUID> {
}
