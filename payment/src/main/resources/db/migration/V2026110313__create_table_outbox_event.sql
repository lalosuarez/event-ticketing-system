CREATE TABLE payment.outbox_event
(
    id             UUID PRIMARY KEY         DEFAULT uuidv7(),
    aggregate_type VARCHAR(100)                                       NOT NULL, -- payment
    aggregate_id   VARCHAR(255)                                       NOT NULL, -- order id
    event_type     VARCHAR(100)                                       NOT NULL, -- PaymentCreatedEvent, PaymentDeclinedEvent, etc.
    destination    VARCHAR(255)                                       NOT NULL, -- Topic or queue name
    payload        JSONB                                              NOT NULL,
    created_at     TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- if Flyway runs after container startup, init-databases.sh should create an empty
-- CREATE PUBLICATION outbox_pub; first so every service's Flyway migration can safely run
-- Add to your shared publication (or create if this is the first service)
-- ALTER PUBLICATION outbox_pub ADD TABLE payment.outbox_event;