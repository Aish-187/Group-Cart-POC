# GroupCart — Collaborative Retail Ordering Platform

A full-stack application that enables users to create shared shopping carts, collaboratively add items, split payments, and track group deliveries. Built with a Spring Boot backend and React frontend.

---

## Tech Stack

| Layer    | Technology                                      |
|----------|-------------------------------------------------|
| Backend  | Java 17, Spring Boot 3.2.5, Spring Data JPA, H2 |
| Frontend | React 19, React Router 7, Axios, Bootstrap 5    |
| Build    | Maven (backend), Vite (frontend)                |
| API Docs | SpringDoc OpenAPI / Swagger UI                  |

---

## Quick Start

### Prerequisites

- Java 17+
- Maven 3.8+
- Node.js 18+ and npm

### Run Backend (port 8080)

```bash
cd group-cart-backend
mvn spring-boot:run
```

Or use the batch script:
```bash
start-backend.bat
```

### Run Frontend (port 5173)

```bash
cd group-cart-frontend
npm install
npm run dev
```

Or use the batch script:
```bash
start-frontend.bat
```

---

## Default Accounts

| Username   | Password      | Role              |
|------------|---------------|-------------------|
| alice      | password123   | USER              |
| bob        | password123   | USER              |
| carol      | password123   | USER              |
| manager    | password123   | STORE_MANAGER     |
| delivery1  | password123   | DELIVERY_PARTNER  |
| delivery2  | password123   | DELIVERY_PARTNER  |

---

## Features

- **Group Cart Creation** — Create a cart and share via unique code or link
- **Collaborative Shopping** — Multiple users add items to the same cart
- **Product Catalogue** — Browse items by category with search, sort, and pagination
- **Split Payments** — Each participant pays their share (UPI, Card, Netbanking, Wallet, COD)
- **Delivery Scheduling** — Set preferred delivery date and time
- **Order Tracking** — Real-time order status updates through the lifecycle
- **Store Manager Dashboard** — Manage orders and assign delivery partners
- **Delivery Partner Dashboard** — View and complete assigned deliveries
- **In-App Notifications** — Events for cart joins, order placements, and deliveries

---

## Project Structure

```
group-cart-backend/          Spring Boot API
├── src/main/java/com/example/groupcart/
│   ├── controller/          REST controllers
│   ├── dto/                 Request/Response DTOs
│   ├── entity/              JPA entities
│   ├── exception/           Error handling
│   ├── repository/          Data repositories
│   └── service/             Business logic
└── src/main/resources/
    ├── application.properties
    └── data.sql             Seed data

group-cart-frontend/         React SPA
├── src/
│   ├── api/                 Axios configuration
│   ├── components/          Reusable UI components
│   ├── pages/               Route-level pages
│   └── services/            API service modules
└── package.json
```

---

## API Documentation

When the backend is running:

- **Swagger UI:** http://localhost:8080/swagger-ui.html
- **H2 Console:** http://localhost:8080/h2-console
  - JDBC URL: `jdbc:h2:mem:groupcartdb`
  - Username: `sa`
  - Password: *(empty)*

---

## Key Workflows

1. **Create & Share Cart** → User creates cart → gets share code → shares with friends
2. **Shop Together** → All participants browse items and add to the shared cart
3. **Checkout** → View summary → each user records their payment → schedule delivery → place order
4. **Fulfil** → Store manager assigns delivery partner → partner delivers → order marked complete

---

## License

Internal project — not for redistribution.
