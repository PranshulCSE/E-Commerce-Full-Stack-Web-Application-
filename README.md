#  Online Computer Store (MERN Stack E-Commerce)

##  Project Overview

This is a full-stack **E-Commerce Web Application** for an **Online Computer Store**, built using the **MERN Stack**.

The platform allows users to browse computer products, add them to cart, and securely complete purchases. It also includes an **admin panel** for managing products and orders.

This project demonstrates real-world implementation of **authentication, payment integration, and scalable backend architecture**.

---


##  Key Features

###  User Features

* User Registration & Login (JWT Authentication)
* Browse Computer Products
* Add to Cart & Manage Cart
* Secure Checkout System
* filtering product  
* Online Payment Integration (Razorpay)

###  Admin Features

* Admin Dashboard
* Add / Update / Delete Products
* Manage Orders
* View User Activity

---

##  Tech Stack

### Frontend

* React.js
* HTML5
* CSS3
* JavaScript

### Backend

* Node.js
* Express.js

### Database

* MongoDB

### Other Technologies

* JWT Authentication
* RESTful APIs
* Razorpay Payment Gateway
* Git & GitHub

---



## Installation & Setup

Install dependencies in the application folders:

```bash
cd backend && npm install
cd ../frontend && npm install
```

Create `backend/.env` with:

```env
MONGO_URL=your_mongodb_connection_string
CLIENT_SECRET_KEY=a_long_random_jwt_secret
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
CLIENT_URL=http://localhost:5173
```

For production, set `CLIENT_URL` to the deployed frontend origin and serve the
frontend and API over HTTPS. `CLIENT_URLS` may be used for a comma-separated
list of allowed frontend origins. Do not commit the backend `.env` file.

Optionally set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and
`CLOUDINARY_API_SECRET` for image uploads. Set `PORT` if the backend should use
a port other than 5000.

The frontend defaults to the local API at `http://localhost:5000`. To use a
deployed backend, set `VITE_API_BASE_URL` to its origin when building the
frontend. Set `VITE_RAZORPAY_KEY_ID` in the frontend environment to the
matching public Razorpay key ID.

Run the backend and frontend in separate terminals:

```bash
cd backend && npm run dev
cd frontend && npm run dev
```

Administrative API access requires a user whose database role is `admin`.

---

## 💳 Payment Integration

* Integrated **Razorpay** for secure online payments
* Supports UPI, Cards, and Net Banking (Test Mode Supported)

---



##  Screenshots

##  Screenshots
###  Login & Register Page
![Home](screenshots/login.png)
###  Home Page
![Home](screenshots/home.png)

###  product Page
![Cart](screenshots/product.png)

###  Checkout Page
![Checkout](screenshots/checkout.png)

###  Admin Panel
![Admin](screenshots/admin.png)

###  user Account page 
![Admin](screenshots/user.png)

##  Author

**Pranshul Threja**

* Data Scientist
* MERN Stack Developer
* AI/ML Enthusiast

---

## ⭐ Future Enhancements

* Ai Based Product Recommendation System 
* Order Tracking System
* Email Notifications
* Reviews & Ratings System
* Advanced Admin Analytics Dashboard

---

