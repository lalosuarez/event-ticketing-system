# Getting Started

## Flyway

To recreate items:

```postgresql
DELETE FROM flyway_schema_history WHERE version = '20260924';
```

## CDC with Debezium
Register One Debezium Connector per Service Database

Notice how `database.hostname` uses your compose service name `postgres_18` on internal port `5432`,
and each database gets a unique `slot.name` and `topic.prefix`:

```shell
curl -X POST http://localhost:9093/connectors \
  -H "Content-Type: application/json" \
  -d '{
    "name": "payment-outbox-connector",
    "config": {
      "connector.class": "io.debezium.connector.postgresql.PostgresConnector",
      "tasks.max": "1",
      "database.hostname": "postgres_18",
      "database.port": "5432",
      "database.user": "'"$DB_USERNAME"'",
      "database.password": "'"$DB_PASSWORD"'",
      "database.dbname": "payments",
      "topic.prefix": "payment.cdc",
      "slot.name": "payment_outbox_slot",
      "plugin.name": "pgoutput",
      "publication.name": "outbox_pub",
      "publication.autocreate.mode": "filtered",
      "table.include.list": "payment.outbox_event",
      "tombstones.on.delete": "false",
      "transforms": "outbox",
      "transforms.outbox.type": "io.debezium.transforms.outbox.EventRouter",
      "transforms.outbox.table.field.event.id": "id",
      "transforms.outbox.table.field.event.key": "aggregate_id",
      "transforms.outbox.table.field.event.type": "event_type",
      "transforms.outbox.table.field.event.payload": "payload",
      "transforms.outbox.route.by.field": "destination",
      "transforms.outbox.route.topic.replacement": "${routedByValue}",
      "transforms.outbox.table.expand.json.payload": "true",
      "transforms.outbox.table.fields.additional.placement": "event_type:header:eventType",
      "value.converter": "org.apache.kafka.connect.json.JsonConverter",
      "value.converter.schemas.enable": "false"
    }
  }'
```

Verify the connector task is RUNNING (not FAILED due to missing publication or database name):

```shell
curl -s http://localhost:9093/connectors/payment-outbox-connector/status
```

Delete connector:

```shell
curl -X DELETE http://localhost:9093/connectors/payment-outbox-connector
```

### Create Payment

http://localhost:8083/graphiql

```graphql
mutation PaymentMutation {
  stripePayment(
    stripePaymentRequest: { orderId: "01a1224c-289f-7206-88bf-6d1c2a9edc3b", token: "tok_1234" }
  ) {
    status
  }
}
```
