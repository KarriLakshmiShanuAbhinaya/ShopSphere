# 🛍️ E-Commerce Platform

A full-stack e-commerce application with a **Admin Dashboard** and **Customer Storefront**, built using React (Vite), Node.js, Express, PostgreSQL (Prisma ORM), JWT authentication, and Multer image uploads.

---

## 📁 Project Structure

```
abhivin_ecommerce/
├── server/          # Node.js + Express + Prisma backend
├── admin/           # React admin dashboard (Vite)
└── customer/        # React customer storefront (Vite)
```

---

## 🚀 Quick Start

### 1. Configure the Database

Edit `server/.env` and set your PostgreSQL (Neon) connection string:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/ecommerce?schema=public"
```

### 2. Run Database Migrations

```bash
cd server
npm run prisma:migrate
npm run db:seed     # (optional) adds sample products
```

### 3. Start the Backend

```bash
cd server
npm run dev
```
Server runs at **http://localhost:5000**

### 4. Start the Admin Dashboard

```bash
cd admin
npm run dev
```
Opens at **http://localhost:5173**

### 5. Start the Customer Storefront

```bash
cd customer
npm run dev
```
Opens at **http://localhost:5174**

---

## 🔑 Admin Login Credentials

| Field    | Value       |
|----------|-------------|
| Username | `admin`     |
| Password | `admin@123` |

---

## 🛠️ Technology Stack

| Layer         | Technology                    |
|---------------|-------------------------------|
| Frontend      | React 19 + Vite 8             |
| Backend       | Node.js + Express             |
| Database      | Neon PostgreSQL               |
| ORM           | Prisma                        |
| Auth          | JWT (jsonwebtoken)            |
| Passwords     | bcryptjs                      |
| File Upload   | Multer (local) / Cloudinary   |
| Email         | Nodemailer (SMTP optional)    |

---

## 🌐 API Endpoints

### Admin
| Method | Endpoint                  | Description            |
|--------|---------------------------|------------------------|
| POST   | `/api/admin/login`        | Admin login            |
| GET    | `/api/admin/dashboard`    | Dashboard stats        |
| POST   | `/api/admin/product`      | Add product            |
| GET    | `/api/admin/products`     | List all products      |
| PUT    | `/api/admin/product/:id`  | Update product         |
| DELETE | `/api/admin/product/:id`  | Delete product         |
| GET    | `/api/admin/orders`       | View all orders        |
| PUT    | `/api/admin/order/:id/status` | Update order status |

### Customer
| Method | Endpoint            | Description            |
|--------|---------------------|------------------------|
| POST   | `/api/register`     | Register customer      |
| POST   | `/api/login`        | Customer login         |
| GET    | `/api/products`     | Browse products        |
| GET    | `/api/product/:id`  | Product details        |
| POST   | `/api/cart`         | Add to cart            |
| GET    | `/api/cart`         | View cart              |
| PUT    | `/api/cart/:id`     | Update cart quantity   |
| DELETE | `/api/cart/:id`     | Remove from cart       |
| POST   | `/api/checkout`     | Place order            |
| GET    | `/api/orders`       | My order history       |

---

## ⚙️ Environment Variables

### `server/.env`

```env
PORT=5000
JWT_SECRET=your_secret_here
DATABASE_URL=your_neon_connection_string
ADMIN_NOTIFICATION_EMAIL=admin@ecommerce.com

# Optional - SMTP for email notifications
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=

# Optional - Cloudinary for cloud image storage
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

---

## 📋 Order Status Flow

```
Pending → Accepted → Packed → Shipped → Delivered
```

Admin changes status from the Orders page. Customer sees real-time status in "My Orders".

---

## 📸 Image Uploads

- Without Cloudinary config → images stored in `server/uploads/` served statically
- With Cloudinary config → images uploaded to cloud automatically after product creation

---

## 📧 Email Notifications

- Without SMTP config → order details are printed to the **server terminal console**
- With SMTP config → order confirmation email sent to `ADMIN_NOTIFICATION_EMAIL`
