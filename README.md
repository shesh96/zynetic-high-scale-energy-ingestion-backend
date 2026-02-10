# High-Scale Energy Ingestion Engine

This project implements a robust backend system for ingesting and analyzing telemetry data from Smart Meters and EV Chargers. It is designed to handle high-throughput write operations and provide fast analytical queries.

## 🚀 Features

- **Polymorphic Ingestion**: Automatically detects and processes `Meter` and `Vehicle` telemetry streams.
- **Hot & Cold Storage**:
  - **Hot Store**: Keeps the *latest* state of every device for instant access (Upsert).
  - **Cold Store**: Appends every reading for historical audit (Insert).
- **Optimized Analytics**: Calculates efficiency ratios and aggregates performance metrics over 24h windows without full table scans.
- **Data Correlation**: Links independent Meter and Vehicle streams via a mapping strategy.

## 🛠 Tech Stack

- **Runtime**: Node.js (v18+)
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: PostgreSQL (TimescaleDB ready)
- **ORM**: TypeORM
- **Validation**: Zod

## 📦 Setup & Installation

### Prerequisites
- [Node.js](https://nodejs.org/)
- [Docker Desktop](https://www.docker.com/products/docker-desktop) (Required for Database)

### Steps

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start Database**
   ```bash
   docker compose up -d
   ```

3. **Seed Data** (Optional, for testing)
   ```bash
   npm run seed
   ```

4. **Run Application**
   ```bash
   npm run dev
   ```

## 📡 API Endpoints

### 1. Ingest Telemetry
**POST** `/v1/ingest`

**Payload (Smart Meter):**
```json
{
  "meterId": "meter-001",
  "kwhConsumedAc": 1250.5,
  "voltage": 220,
  "timestamp": "2023-10-27T10:00:00Z"
}
```

**Payload (EV Vehicle):**
```json
{
  "vehicleId": "vehicle-abc",
  "soc": 85.5,
  "kwhDeliveredDc": 1200.2,
  "batteryTemp": 32.5,
  "timestamp": "2023-10-27T10:00:00Z"
}
```

### 2. Get Performance Analytics
**GET** `/v1/analytics/performance/:vehicleId`

**Response:**
```json
{
  "vehicleId": "vehicle-abc",
  "meterId": "meter-001",
  "period": "24h",
  "totalEnergyConsumedAc": 50.5,
  "totalEnergyDeliveredDc": 42.1,
  "efficiencyRatio": 0.8336,
  "averageBatteryTemp": 31.2
}
```

## 🏗 Architecture & Design Decisions

### 1. Handling 14.4 Million Rows Daily
The system is designed to handle ~10,000 devices reporting every minute (10,000 * 1440 = 14.4m req/day).

- **Write Path**: 
  - We use extremely lightweight `INSERT` operations for history (Cold Store).
  - We use `UPSERT` on the `DeviceState` table (Hot Store) to ensure the status dashboard never scans the history table.
  - **TypeORM** is used for safety, but for extreme scale, raw SQL `COPY` commands or a message queue (Kafka/RabbitMQ) buffer would be added.

### 2. Storage Strategy (Hot vs. Cold)
- **Cold Store (`VehicleReading`, `MeterReading`)**:
  - Optimized for **Writes** (Append-only).
  - Indexed by `(deviceId, timestamp)` (B-Tree) to allow fast range queries for analytics.
  - *Future Optimization*: Use **TimescaleDB** hypertables for automatic partitioning by time.
- **Hot Store (`DeviceState`)**:
  - Optimized for **Reads** (Latest status).
  - Uses `JSONB` for flexibility if the device schema changes.

### 3. Analytics Optimization (No Full Table Scans)
The requirement "No Full Table Scan" is satisfied by:
- Creating composite indexes on `[meterId, timestamp]` and `[vehicleId, timestamp]`.
- The Analytics service query specifically filters by `ID` AND a `timestamp` range.
- The PostgreSQL Query Planner uses the index to "seek" directly to the relevant blocks, scanning only the rows for that specific vehicle in the last 24h, not the entire 14m row table.

### 4. Data Correlation
Since streams are independent, we introduced a `FleetMapping` table to link `vehicleId` to `meterId`. This allows us to look up the correct meter when querying performance for a vehicle.

## 🧪 Testing

Run standard tests (if implemented) or use the seeded data to verify endpoints manually.

```bash
# To verify manually
curl -X GET http://localhost:3000/v1/analytics/performance/vehicle-123
```
