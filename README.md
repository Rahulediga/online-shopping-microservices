# Online Shopping Microservices Application

A full-stack e-commerce platform built with **Java 25**, **Spring Boot 3.5.16**, **Spring Cloud 2025.0.0**, **MySQL 8.x**, and a **Vite + React** frontend featuring separate **Customer** and **Admin** portals.

---

## System Architecture

```mermaid
flowchart TB
    Client["Frontend (Vite + React)<br/>http://localhost:5173 / 5174"] -->|"REST /api/**"| Gateway["API Gateway<br/>Port 8080"]
    Eureka["Discovery Server (Eureka)<br/>Port 8761"] <-->|"Service Registration & Lookup"| Gateway

    Gateway -->|"/api/products/**"| Product["Product Service<br/>Port 8081"]
    Gateway -->|"/api/users/**"| User["User Service<br/>Port 8082"]
    Gateway -->|"/api/orders/**"| Order["Order Service<br/>Port 8083"]
    Gateway -->|"/api/payments/**"| Payment["Payment Service<br/>Port 8084"]

    Eureka <--> Product
    Eureka <--> User
    Eureka <--> Order
    Eureka <--> Payment

    Order -->|"OpenFeign + Resilience4j"| User
    Order -->|"OpenFeign + Resilience4j"| Product
    Order -->|"OpenFeign + Resilience4j"| Payment

    Product --> ProductDB[("MySQL: productdb")]
    User --> UserDB[("MySQL: userdb")]
    Order --> OrderDB[("MySQL: orderdb")]
    Payment --> PaymentDB[("MySQL: paymentdb")]
```

### Order Placement & Payment Flow

```mermaid
sequenceDiagram
    participant C as Customer (React UI)
    participant GW as API Gateway (8080)
    participant OS as Order Service (8083)
    participant US as User Service (8082)
    participant PS as Product Service (8081)
    participant PAY as Payment Service (8084)

    C->>GW: POST /api/orders {userId, productId, quantity}
    GW->>OS: Route via lb://order-service
    OS->>US: Feign GET /api/users/{userId}
    OS->>PS: Feign GET /api/products/{productId}
    OS->>PS: Feign PUT /api/products/{productId}/reduce-stock
    OS->>PAY: Feign POST /api/payments (Simulated)
    PAY-->>OS: PaymentResponse (SUCCESS + transactionId)
    OS-->>GW: 201 Created (CONFIRMED)
    GW-->>C: Order Confirmation
```

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Language** | Java 25 |
| **Backend Framework** | Spring Boot 3.5.16 |
| **Service Discovery** | Spring Cloud Netflix Eureka |
| **API Gateway** | Spring Cloud Gateway (with CORS) |
| **Inter-Service Communication** | Spring Cloud OpenFeign |
| **Fault Tolerance** | Resilience4j Circuit Breaker |
| **Database** | MySQL 8.x (Database-per-Service pattern) |
| **Build Tool** | Maven (Wrapper included) |
| **Frontend** | React 19, Vite 6, Vanilla CSS, Lucide Icons |
| **Containerization** | Docker & Docker Compose |

---

## Microservices & Ports

| Service | Port | Database | Responsibility |
| :--- | :--- | :--- | :--- |
| **discovery-server** | `8761` | — | Eureka service registration & discovery |
| **api-gateway** | `8080` | — | Single entry point, load-balanced routing (`lb://`), CORS |
| **product-service** | `8081` | `productdb` | Product catalog, image URLs, inventory & stock reduction |
| **user-service** | `8082` | `userdb` | User registration, profile CRUD, role-based login (`USER` / `ADMIN`) |
| **order-service** | `8083` | `orderdb` | Order placement, status management, Feign orchestration & Resilience4j fallback |
| **payment-service** | `8084` | `paymentdb` | Simulated payment processing & transaction history |

> Each business service owns its own MySQL schema (`productdb`, `userdb`, `orderdb`, `paymentdb`) with zero shared JPA entities or repositories.

---

## Project Structure

```text
online-shopping-microservices/
├── backend/
│   ├── discovery-server/      # Eureka Server (8761)
│   ├── api-gateway/           # Spring Cloud Gateway (8080)
│   ├── product-service/       # Product Catalog & Stock (8081)
│   ├── user-service/          # Users & Role Auth (8082)
│   ├── order-service/         # Orders + OpenFeign + Resilience4j (8083)
│   ├── payment-service/       # Simulated Payments (8084)
│   ├── docker-compose.yml     # MySQL 8 + all 6 services
│   ├── init-databases.sql     # Creates all 4 MySQL databases
│   └── start-all.ps1          # Launches all 6 services locally on Windows
└── frontend/
    ├── src/
    │   ├── api.js             # API Gateway client
    │   ├── App.jsx            # Role-based routing (Customer vs Admin)
    │   ├── index.css          # Dark glassmorphism design system
    │   └── components/
    │       ├── AuthView.jsx           # Dual Login (User / Admin) & Registration
    │       ├── CustomerDashboard.jsx  # Storefront, My Orders, My Payments
    │       └── AdminDashboard.jsx     # KPIs, Product CRUD, Orders, Payments, Users
    ├── package.json
    └── vite.config.js
```

---

## API Endpoints (via API Gateway `http://localhost:8080`)

- **Products**: `POST /api/products`, `GET /api/products`, `GET /api/products/{id}`, `PUT /api/products/{id}`, `DELETE /api/products/{id}`, `PUT /api/products/{id}/reduce-stock?quantity=`
- **Users & Auth**: `POST /api/users`, `POST /api/users/login`, `GET /api/users`, `GET /api/users/{id}`, `PUT /api/users/{id}`, `DELETE /api/users/{id}`
- **Orders**: `POST /api/orders`, `GET /api/orders`, `GET /api/orders/{id}`, `PUT /api/orders/{id}/status`
- **Payments**: `POST /api/payments`, `GET /api/payments`, `GET /api/payments/{id}`, `GET /api/payments/order/{orderId}`

---

## Getting Started

### Option 1: Run Locally

1. **Create MySQL Databases** using `backend/init-databases.sql`:
   ```sql
   CREATE DATABASE IF NOT EXISTS userdb;
   CREATE DATABASE IF NOT EXISTS productdb;
   CREATE DATABASE IF NOT EXISTS orderdb;
   CREATE DATABASE IF NOT EXISTS paymentdb;
   ```
2. **Start all 6 backend services**:
   ```powershell
   cd backend
   .\start-all.ps1
   ```
   Verify all services are registered at `http://localhost:8761`.
3. **Start the frontend**:
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```

### Option 2: Run with Docker Compose

```powershell
cd backend
docker compose up --build
```

---

## Demo Login Credentials

Seeded automatically on startup by `user-service`:

| Portal | Email | Password | Role |
| :--- | :--- | :--- | :--- |
| **User Login** | `user@ecommerce.com` | `user123` | `USER` |
| **Admin Login** | `admin@ecommerce.com` | `admin123` | `ADMIN` |
