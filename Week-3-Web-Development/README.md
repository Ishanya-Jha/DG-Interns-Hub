# Furnisher's Web

A full-stack furniture e-commerce demo built as the web-based evolution of my earlier VB.NET desktop furniture management project.

## Features

- Responsive furniture storefront
- Product catalogue, categories and product images
- Shopping cart with quantity and price calculation
- User registration and login
- Password hashing with bcrypt
- JWT-protected order placement
- Checkout and order confirmation flow
- Server-side product and price validation
- MongoDB persistence through Mongoose
- Express static hosting for the frontend

> **Demo limitation:** This project does not process real payments. Payment method selection is for demonstrating the checkout flow only.

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JSON Web Tokens (JWT), bcryptjs |
| Security middleware | Helmet, express-rate-limit |
| Deployment target | Render Web Service + MongoDB Atlas Free Cluster |

## Project Structure

```text
Week-3-Web-Development/
├── backend/
│   ├── .env.example
│   ├── db.js
│   ├── package.json
│   └── server.js
├── database/
│   └── ecommers_db.sql       # Legacy MySQL schema/reference
├── frontend/
│   ├── index.html
│   ├── products.html
│   ├── dashboard.html
│   ├── cart.html
│   ├── checkout.html
│   ├── payment.html
│   ├── confirmation.html
│   ├── login.html
│   ├── signup.html
│   ├── sale.html
│   ├── style.css
│   ├── script.js
│   └── images/
└── README.md
```

## Run Locally

### 1. Requirements

- Node.js 20 or later
- A MongoDB Atlas cluster or local MongoDB instance

### 2. Install backend dependencies

```bash
cd backend
npm install
```

### 3. Configure environment variables

Create `backend/.env` using `.env.example` as the template:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
```

Never commit `.env` or publish database credentials.

### 4. Start the application

```bash
npm start
```

Open `http://localhost:5000` in your browser. Express serves both the frontend and `/api` endpoints from the same origin.

On the first successful database connection, the backend inserts the eight starter products from the legacy SQL seed data if the MongoDB `products` collection is empty. Existing collections are not overwritten.

## API Endpoints

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/api/health` | Health check | No |
| GET | `/api/products` | List products | No |
| GET | `/api/products/:id` | Get one product | No |
| POST | `/api/users/register` | Register account | No |
| POST | `/api/users/login` | Login and receive JWT | No |
| POST | `/api/orders` | Place an order | Bearer token |

## Deploy on Render

1. Push this project to GitHub.
2. Create a MongoDB Atlas **Free** cluster and create a database user.
3. Add the Render outbound access policy required by your Atlas network access configuration. For a portfolio demo, Atlas network access may be configured to allow access from anywhere (`0.0.0.0/0`), but use a strong database password and never expose the connection string.
4. In Render, create a **Web Service** connected to the repository.
5. Set the root directory to `Week-3-Web-Development/backend` if the repository contains the parent project folders. If this folder is the repository root, leave the root directory blank.
6. Set build command to `npm install` and start command to `npm start`.
7. Add these environment variables in Render:
   - `MONGODB_URI`: Atlas connection string, including the database name `furnishers`.
   - `JWT_SECRET`: a long, random secret.
   - `NODE_ENV`: `production`.
8. Deploy and test `/api/health`, registration, login, products and order placement.

### Free-tier notes

- Atlas Free clusters provide 512 MB storage and have throughput and transfer limits. They are suitable for a small demo, not a production store.
- Render Free web services spin down after 15 minutes without inbound traffic. The first request after inactivity can take about a minute to wake up.
- Free-tier availability and limits can change. Check the provider dashboards before deployment.

## Security Notes

- Passwords are hashed before storage.
- Login is protected by a rate limiter.
- Order creation requires a valid JWT.
- The server derives the customer identity from the JWT, not a client-supplied user ID.
- Product names and prices are loaded from the database on the server; browser-submitted prices are not trusted.
- Real payment gateway integration, email verification, password reset, and production-grade operational monitoring are not implemented.

## Legacy MySQL Data

`database/ecommers_db.sql` is retained as a reference to the original database design. The current backend uses MongoDB. The backend seeds the eight products present in that SQL file when the MongoDB products collection is empty. Existing MySQL user accounts are not migrated; users must register again on the MongoDB-backed version.

## Author

**Ishanya Jha**

MCA Student | Full-Stack Development | Software Engineering

- GitHub: https://github.com/Ishanya-Jha
- LinkedIn: https://www.linkedin.com/in/ishanya-jha-9279b324a/
- Portfolio: https://ishanya-portfolio.vercel.app/#projects
