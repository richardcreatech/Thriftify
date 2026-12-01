#  Thriftify

Your modern marketplace for discovering, buying, and selling pre-loved fashion with confidence.

##  Description

Thriftify is a full-stack marketplace designed to make second-hand shopping simple, accessible, and enjoyable. The platform connects buyers with sellers through an intuitive interface where users can browse unique fashion items, manage listings, communicate securely, and discover affordable styles while promoting sustainable shopping habits.

## Problem

Buying and selling second-hand items can often be frustrating due to:

- Scattered listings across multiple platforms
- Poor product organization and search experiences
- Limited communication between buyers and sellers
- Difficulty managing personal listings
- Lack of a dedicated, modern marketplace focused on simplicity and trust

Thriftify addresses these challenges by providing a centralized platform with a clean user experience and intuitive marketplace features.

## Features

-  Search and filter product listings
-  Browse items by category
-  Upload product images
-  User authentication and authorization
- Email verification required before profile changes are saved
- Create, edit, and manage listings
-  Save or favorite items (if implemented)
-  Responsive design

## Aggregate Product Catalogue API

Authenticated clients can retrieve products from all marketplaces with one request:

```http
GET /market/all_products
Authorization: Bearer <token>
```

The response contains the combined `products` array, `totalProducts`, and a
`marketplaceCounts` array with each marketplace's ID, name, and product count.
Products include their marketplace details and existing product information.

## 🛠️ Tech Stack

### Frontend
- React
- HTML5
- CSS3
- JavaScript

### Backend
- Node.js
- Express.js

### Database
- MongoDB

### File Storage
- Cloudinary

### Authentication
- JWT Authentication

### APIs
- REST API

### Other Tools
- Git & GitHub
- Multer

## 🚀 Getting Started

```bash
# Clone the repository
git clone <repository-url>

# Install frontend dependencies
cd client
npm install

# Install backend dependencies
cd ../server
npm install

# Start the development servers
npm run dev
```

The server needs SMTP credentials to send account and profile verification codes. Configure `SMTP_USER` and `SMTP_PASSWORD` in `server/.env`. Optionally set `SMTP_HOST` and `SMTP_PORT`; they default to Gmail SMTP on port 465.

Image uploads require `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in `server/.env`.

## 📂 Project Structure
