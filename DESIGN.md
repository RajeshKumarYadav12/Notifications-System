# 📄 System Design Document

**System architecture and design decisions for the scalable Notification Service.**

---

# 🏗 Architecture Overview

The system is built as a highly decoupled microservice architecture using **Node.js, Express, PostgreSQL, and Redis.**

---

# 🔄 System Workflow

```
Client Request
      │
      ▼
Express API (Stateless)
      │
      ▼
PostgreSQL (Idempotency Check)
      │
      ▼
BullMQ Queue (Redis)
      │
      ▼
BullMQ Worker
      │
      ▼
Read User Preferences
      │
      ▼
Send Email / SMS / Push
      │
      ▼
Update Delivery Status
```

---

# 🛠 Architecture Components

## 1️⃣ API Layer (Express)

- Completely stateless
- Accepts notification requests
- Checks idempotency in PostgreSQL
- Pushes jobs into Redis using BullMQ
- Returns **201 Created** immediately

---

## 2️⃣ Worker Layer (BullMQ)

A separate Node.js worker process:

- Pulls jobs from Redis
- Reads latest user preferences
- Checks opt-in / opt-out settings
- Executes notification delivery

---

## 3️⃣ Storage Layer (PostgreSQL)

Responsible for storing:

- User Preferences
- Notifications
- Delivery Records

---

# 🗄 Database Schema (Prisma)

## UserPreference

Stores:

- Email Enabled
- SMS Enabled
- Webhook URLs

---

## Notification

Stores:

- Idempotency Key
- Priority
- Parent Notification Request

---

## Delivery

Stores child delivery records.

Example:

If a notification requests both **Email** and **SMS**, two Delivery records are created.

This allows:

- Email → SENT
- SMS → FAILED

Only the failed SMS delivery is retried.

---

# 🔁 Failure Handling & Retries

## Exponential Backoff

If an external provider fails:

- BullMQ retries automatically
- Maximum 3 retries
- Exponential delay between retries

This prevents overwhelming external services.

---

## Circuit Breaker (Bonus)

External providers are wrapped using **Opossum**.

If continuous failures occur:

- Circuit opens
- Requests are skipped temporarily
- Provider gets time to recover

This protects external systems during outages.

---

# 📈 Scalability

The system supports horizontal scaling.

- Express API is completely stateless
- Multiple API pods can run simultaneously
- Redis handles thousands of queue operations
- Additional BullMQ workers can be deployed when queue size increases
- Worker deployment is available in **k8s/worker.yaml**

---

# ⚖️ Design Trade-offs

## PostgreSQL vs MongoDB

PostgreSQL was selected because it provides:

- ACID compliance
- Strong relational integrity
- Reliable transactional tracking between Notifications and Deliveries

---

## BullMQ vs RabbitMQ

BullMQ was chosen because:

- Uses Redis directly
- Redis is already required for Rate Limiting
- Lower infrastructure complexity
- Built-in exponential retry support

---

# 🚀 Design Goals

The architecture focuses on:

- Scalability
- Reliability
- Fault Tolerance
- High Availability
- Fast API Response
- Background Processing
- Clean Separation of Responsibilities

---

# 📌 Summary

The Notification Service follows a decoupled architecture where the API remains lightweight while BullMQ workers handle asynchronous notification delivery. PostgreSQL ensures reliable transactional storage, Redis powers background processing, and BullMQ with Opossum provides resilient retry and failure handling suitable for production workloads.
