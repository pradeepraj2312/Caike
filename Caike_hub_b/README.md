# Caike Hub Backend

Express + MongoDB backend for authentication, AI cake generation, cart, payments, orders, reviews, notifications, and admin management.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and fill all required values.
3. Start server:
   ```bash
   npm run dev
   ```

## Environment Variables

Use `.env.example` as reference.

Required core values:
- `MONGODB_URI`
- `JWT_SECRET`
- `STRIPE_SECRET_KEY` and/or `RAZORPAY_KEY_ID` + `RAZORPAY_KEY_SECRET`
- `SMTP_*` (for email notifications) and/or `TWILIO_*` (for SMS notifications)

## API Endpoints

Base URL: `/api`

### Auth
- `POST /auth/register` (name, email, password, role, phone)
- `POST /auth/login`
- `GET /auth/me` (auth required)

### Cakes
- `GET /cakes`
- `GET /cakes/:cakeId`

### AI Cake Design
- `POST /ai/design` (auth required, accepts `prompt` or multipart `image`)

### Cart
- `GET /cart` (auth required)
- `POST /cart` (auth required, body: cakeId, quantity, customization)
- `DELETE /cart/:cakeId` (auth required)

### Orders
- `POST /orders/checkout` (auth required, uses current cart)
- `POST /orders/place` (auth required, direct items)
- `GET /orders/history` (auth required)
- `GET /orders` (admin)
- `PATCH /orders/:orderId/status` (admin; placed|baking|delivered)

### Reviews
- `POST /reviews` (auth required)
- `GET /reviews/:cakeId`

### Admin
- `POST /admin/cakes`
- `PATCH /admin/cakes/:cakeId`
- `DELETE /admin/cakes/:cakeId`
- `GET /admin/users`
- `PATCH /admin/users/:userId/role`
- `GET /admin/orders`
- `PATCH /admin/orders/:orderId/status`

All admin routes require JWT auth + role `admin`.
