# Tracking Endpoints

## Base URL

`https://api.logistics-dispatcher.local`

## Authentication

All requests require a bearer token:

```http
Authorization: Bearer <access_token>
```

## Core Tracking Endpoints

### Get shipment by tracking number

`GET /v1/tracking/shipments/{trackingNumber}`

#### Example Response

```json
{
  "trackingNumber": "LD-10004591",
  "status": "in_transit",
  "carrierCode": "DHL",
  "currentLocation": {
    "city": "Columbus",
    "country": "US"
  },
  "lastEventAt": "2026-02-18T23:48:00Z",
  "eta": "2026-02-21T18:00:00Z"
}
```

### List shipment events

`GET /v1/tracking/shipments/{trackingNumber}/events`

#### Query Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| `limit` | integer | no | Page size, default `50`, max `200`. |
| `cursor` | string | no | Opaque token for next page. |

#### Example Response

```json
{
  "items": [
    {
      "eventCode": "ARRIVED_AT_HUB",
      "description": "Shipment arrived at sorting hub",
      "eventAt": "2026-02-18T23:48:00Z",
      "location": {
        "city": "Columbus",
        "country": "US"
      }
    }
  ],
  "nextCursor": "eyJvZmZzZXQiOjUwfQ=="
}
```

### Push external tracking event

`POST /v1/tracking/events`

#### Example Request

```json
{
  "trackingNumber": "LD-10004591",
  "eventCode": "OUT_FOR_DELIVERY",
  "eventAt": "2026-02-19T07:15:00Z",
  "location": {
    "city": "Columbus",
    "country": "US"
  },
  "metadata": {
    "courierId": "CR-901"
  }
}
```

#### Example Response

```json
{
  "id": "evt_01jv0dp23ngv71z0jdt8f8yrn1",
  "accepted": true
}
```

## Error Codes

| HTTP | Code | Meaning | Action |
| --- | --- | --- | --- |
| `400` | `VALIDATION_ERROR` | Invalid request payload or query parameter. | Fix request schema and retry. |
| `401` | `UNAUTHORIZED` | Access token is missing, expired, or invalid. | Refresh token and retry. |
| `404` | `SHIPMENT_NOT_FOUND` | Tracking number does not exist. | Verify tracking number. |
| `409` | `EVENT_DUPLICATE` | Event already ingested for the same timestamp and code. | Skip duplicate or change idempotency key. |
| `429` | `RATE_LIMITED` | Too many requests. | Retry with exponential backoff. |
| `500` | `INTERNAL_ERROR` | Unexpected server-side failure. | Retry later and contact support if persistent. |

## Finance Schemas (Billing Integration)

The tracking API can attach billing details for cost reconciliation.

### `ShipmentCharge`

```json
{
  "chargeId": "chg_01jv0dz74v0yqsfnh4b5c8hmk5",
  "trackingNumber": "LD-10004591",
  "currency": "USD",
  "lineItems": [
    {
      "type": "base_freight",
      "amount": 42.5
    },
    {
      "type": "fuel_surcharge",
      "amount": 8.1
    }
  ],
  "totalAmount": 50.6,
  "invoicedAt": "2026-02-19T11:00:00Z"
}
```

### `PayoutSummary`

```json
{
  "carrierCode": "DHL",
  "periodStart": "2026-02-01",
  "periodEnd": "2026-02-15",
  "shipmentsCount": 1280,
  "currency": "USD",
  "grossAmount": 61982.44,
  "feesAmount": 2479.3,
  "netAmount": 59503.14
}
```
