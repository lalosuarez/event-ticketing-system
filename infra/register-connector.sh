#!/bin/sh
set -e

echo "Waiting for Debezium Connect REST API..."
until curl -sf http://localhost:8083/connectors > /dev/null; do
  sleep 2
done

echo "Registering payment-outbox-connector..."
curl -sf -X PUT http://localhost:8083/connectors/payment-outbox-connector/config \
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
  }

echo "\nConnector registered successfully."