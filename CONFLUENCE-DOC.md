# GroupCart — Technical Documentation

## 1. Overview

GroupCart is a collaborative retail ordering platform that allows multiple users to create shared shopping carts, add items together, split payments, and track group deliveries. It simulates a real-world group-buying experience inspired by M&S Food online ordering.

---

## 2. Architecture

### High-Level Architecture

```
┌─────────────────┐         ┌──────────────────────┐         ┌──────────────┐
│  React Frontend │  HTTP   │  Spring Boot Backend  │   JPA   │  H2 Database │
│  (Vite, port    │ ──────► │  (REST API, port      │ ──────► │  (In-memory) │
│   5173)         │  Axios  │   8080)               │         │              │
└─────────────────┘         └──────────────────────┘         └──────────────┘
```

### Technology Stack

| Component       | Technology                     | Version  |
|-----------------|--------------------------------|----------|
| Backend Runtime | Java                           | 17       |
| Backend Framework | Spring Boot                  | 3.2.5    |
| ORM             | Spring Data JPA (Hibernate)    | —        |
| Database        | H2 (in-memory)                 | —        |
| API Docs        | SpringDoc OpenAPI              | 2.5.0    |
| Frontend        | React                          | 19.2.6   |
| Routing         | React Router DOM               | 7.16.0   |
| HTTP Client     | Axios                          | 1.17.0   |
| UI Framework    | Bootstrap                      | 5.3.8    |
| Build (FE)      | Vite                           | 8.0.12   |
| Build (BE)      | Maven                          | 3.8+     |

---

## 3. User Roles & Permissions

| Role | Description | Key Actions |
|------|-------------|-------------|
| **USER** | Regular customer | Create/join carts, browse products, add items, make payments, place orders, track deliveries |
| **STORE_MANAGER** | Back-office operator | View all orders, assign delivery partners, mark orders out-for-delivery |
| **DELIVERY_PARTNER** | Delivery personnel | View assigned deliveries, mark orders as delivered |

---

## 4. Core Features

### 4.1 Group Cart Workflow

1. A user creates a new group cart (given a unique share code)
2. Other users join the cart using the share code or a direct link
3. All participants browse the product catalogue and add items
4. Cart summary shows per-user contributions and totals
5. Each participant records their payment
6. Delivery is scheduled and the order is placed

### 4.2 Product Catalogue

- Categories: Grocery, Dairy, Bakery, Snacks, Personal Care, Household, Beverages
- Features: Category filtering, text search, sort (price, name), pagination
- M&S-inspired clean layout with sidebar navigation

### 4.3 Payment System

- Supported methods: UPI, Card, Netbanking, Wallet, Cash on Delivery
- Per-user payment tracking within the shared cart
- Payment can be marked/unmarked before order placement

### 4.4 Order Management

Order lifecycle:

```
ORDER_PLACED → DELIVERY_PARTNER_ASSIGNED → OUT_FOR_DELIVERY → DELIVERED
```

### 4.5 Notifications

Automatic in-app notifications for:
- User joins a cart
- Order placed
- Delivery partner assigned
- Order delivered

---

## 5. Data Model

### Entity Relationship

```
AppUser (1) ──── (N) CartParticipant (N) ──── (1) GroupCart
                                                      │
                                              ┌───────┼────────┐
                                              │       │        │
                                      GroupCartItem  CartPayment  GroupOrder
                                              │
                                              │
                                         RetailItem
```

### Entities

| Entity | Description | Key Fields |
|--------|-------------|------------|
| AppUser | Registered user | username, password, fullName, address, role |
| RetailItem | Product in catalogue | itemName, category, price, availableQuantity |
| GroupCart | Shared cart | cartName, createdBy, shareCode, status, deliveryDate, deliveryTime |
| CartParticipant | User–Cart association | cartId, userId, username, joinedAt |
| GroupCartItem | Item in a cart | cartId, itemId, itemName, quantity, price, addedBy |
| CartPayment | Payment record | cartId, username, amount, paymentMethod, status |
| GroupOrder | Finalized order | cartId, orderedBy, totalAmount, orderStatus, deliveryPartnerId |
| Notification | In-app notification | recipientUsername, message, type, read |

### Enums

| Enum | Values |
|------|--------|
| UserRole | USER, STORE_MANAGER, DELIVERY_PARTNER |
| CartStatus | ACTIVE, LOCKED, ORDER_PLACED, CANCELLED |
| OrderStatus | ORDER_PLACED, DELIVERY_PARTNER_ASSIGNED, OUT_FOR_DELIVERY, DELIVERED |
| PaymentStatus | PENDING, PAID |
| PaymentMethod | UPI, CARD, NETBANKING, WALLET, COD |

---

## 6. API Reference

Base URL: `http://localhost:8080`

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login with username/password |
| POST | `/api/auth/register` | Register new user |

### Products

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/items` | List all products |
| GET | `/api/items/{id}` | Get product by ID |

### Group Carts

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/group-carts` | Create new cart |
| GET | `/api/group-carts/{cartId}` | Get cart details |
| GET | `/api/group-carts/code/{shareCode}` | Lookup cart by share code |
| GET | `/api/group-carts/active/{username}` | Get user's active carts |
| POST | `/api/group-carts/{cartId}/join` | Join a cart |
| GET | `/api/group-carts/{cartId}/participants` | List participants |
| POST | `/api/group-carts/{cartId}/items` | Add item to cart |
| PUT | `/api/group-carts/{cartId}/items/{cartItemId}` | Update item quantity |
| DELETE | `/api/group-carts/{cartId}/items/{cartItemId}?username=` | Remove item |
| GET | `/api/group-carts/{cartId}/summary` | Cart summary with totals |
| PUT | `/api/group-carts/{cartId}/schedule` | Schedule delivery |
| POST | `/api/group-carts/{cartId}/place-order` | Place order |
| POST | `/api/group-carts/{cartId}/payments` | Record payment |
| GET | `/api/group-carts/{cartId}/payments` | List payments |
| DELETE | `/api/group-carts/{cartId}/payments/{username}` | Remove payment |

### Orders

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/orders/{orderId}` | Get order by ID |
| GET | `/api/orders/cart/{cartId}` | Get order by cart ID |
| GET | `/api/orders/user/{username}` | User's order history |

### Store Manager

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/store-manager/orders` | All orders |
| GET | `/api/store-manager/orders/new` | Pending orders |
| GET | `/api/store-manager/delivery-partners` | Available delivery partners |
| POST | `/api/store-manager/assign-delivery` | Assign delivery partner |
| PUT | `/api/store-manager/orders/{orderId}/out-for-delivery` | Mark out-for-delivery |

### Delivery Partner

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/delivery-partner/orders/{username}` | Assigned orders |
| GET | `/api/delivery-partner/orders/{username}/active` | Active deliveries |
| PUT | `/api/delivery-partner/orders/{orderId}/delivered` | Mark delivered |

### Notifications

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/notifications/{username}` | All notifications |
| GET | `/api/notifications/{username}/unread` | Unread notifications |
| GET | `/api/notifications/{username}/unread-count` | Unread count |
| PUT | `/api/notifications/{notificationId}/read` | Mark as read |
| PUT | `/api/notifications/{username}/read-all` | Mark all read |

---

## 7. Frontend Routes

| Route | Page | Role Required |
|-------|------|---------------|
| `/home` | Login | Public |
| `/register` | Registration | Public |
| `/create-cart` | Create New Cart | USER |
| `/join-cart` | Join Cart (by code) | USER |
| `/join-cart/:shareCode` | Join Cart (pre-filled) | USER |
| `/items` | Product Catalogue | USER |
| `/cart` | Cart View & Management | USER |
| `/checkout` | Checkout & Payment | USER |
| `/orders` | Order History | USER |
| `/orders/:orderId/track` | Order Tracking | USER |
| `/store-manager` | Store Manager Dashboard | STORE_MANAGER |
| `/delivery-partner` | Delivery Partner Dashboard | DELIVERY_PARTNER |

---

## 8. Setup & Deployment

### Prerequisites

- Java 17 or higher
- Maven 3.8+
- Node.js 18+ with npm

### Backend

```bash
cd group-cart-backend
mvn spring-boot:run
```

The backend starts on **port 8080** with an in-memory H2 database pre-loaded with seed data.

**Useful URLs:**
- Swagger UI: http://localhost:8080/swagger-ui.html
- H2 Console: http://localhost:8080/h2-console (JDBC: `jdbc:h2:mem:groupcartdb`, user: `sa`, no password)

### Frontend

```bash
cd group-cart-frontend
npm install
npm run dev
```

The frontend starts on **port 5173** and proxies API calls to port 8080.

---

## 9. Test Accounts

| Username | Password | Role | Notes |
|----------|----------|------|-------|
| alice | password123 | USER | Has address: 12 Baker Street, Bengaluru |
| bob | password123 | USER | Has address: 48 MG Road, Bengaluru |
| carol | password123 | USER | Has address: 7 Church Street, Bengaluru |
| manager | password123 | STORE_MANAGER | Store operations |
| delivery1 | password123 | DELIVERY_PARTNER | Ravi Kumar |
| delivery2 | password123 | DELIVERY_PARTNER | Suresh Patel |

---

## 10. Configuration

### Backend (`application.properties`)

| Property | Value | Description |
|----------|-------|-------------|
| `server.port` | 8080 | API server port |
| `spring.datasource.url` | jdbc:h2:mem:groupcartdb | In-memory DB |
| `spring.jpa.hibernate.ddl-auto` | update | Auto-create schema |
| `spring.h2-console.enabled` | true | Enable H2 web console |

### Frontend (`vite.config.js`)

- Dev server runs on port 5173
- API proxy configured to forward `/api/**` to `http://localhost:8080`

---

## 11. Known Limitations

- **No JWT/session security** — Authentication is client-side only (sessionStorage). Not suitable for production.
- **H2 in-memory database** — Data resets on every backend restart.
- **No real payment gateway** — Payments are recorded locally without external processing.
- **Single-instance** — No horizontal scaling, clustering, or message queues.

---

## 12. Future Enhancements

- JWT-based authentication with refresh tokens
- Persistent database (PostgreSQL/MySQL)
- Real-time updates via WebSocket
- Payment gateway integration (Razorpay/Stripe)
- Email/SMS notifications
- Docker containerisation
- CI/CD pipeline
