# Full-Stack Ride Booking Website Development Prompt

Build a modern, production-style **Ride Booking Web Application**.

## Tech Stack

### Frontend

* React
* Vite
* React Router DOM
* Axios
* CSS or Tailwind CSS
* Responsive design for mobile, tablet, and desktop

### Backend

* Python
* FastAPI
* SQLAlchemy ORM
* Pydantic
* JWT Authentication
* Uvicorn

### Database

* MySQL

Use this development database configuration:

```env
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=admin123
MYSQL_DATABASE=ride_booking_db
```

Do not hardcode credentials inside Python source files. Load them from environment variables using a `.env` file.

---

# Project Name

RideNow

A full-stack ride booking platform where users can register, log in, select pickup and destination locations, calculate fares, book rides, track booking status, and view ride history.

The application should have three main roles:

1. Customer
2. Driver
3. Admin

---

# FRONTEND REQUIREMENTS

Create a clean, modern taxi booking interface.

## Pages

### 1. Home Page

Include:

* Modern hero section
* Navigation bar
* "Book Your Ride" call-to-action
* Pickup location input
* Destination input
* Ride type selection
* Estimated fare
* Book Now button
* Features section
* How It Works section
* Testimonials section
* Footer

Navigation:

* Home
* Book Ride
* My Rides
* Profile
* Login
* Register

---

### 2. Register Page

Fields:

* Full Name
* Email
* Phone Number
* Username
* Password
* Confirm Password

Validate:

* Required fields
* Valid email
* Password confirmation
* Unique username/email

Send registration data to the FastAPI backend.

---

### 3. Login Page

Fields:

* Username or Email
* Password

Features:

* JWT authentication
* Store access token securely
* Redirect user after successful login
* Logout functionality
* Protected routes

---

### 4. Book Ride Page

Allow users to enter:

* Pickup location
* Drop location
* Pickup date and time
* Vehicle type

Vehicle options:

* Bike
* Auto
* Mini
* Sedan
* SUV

Display:

* Base fare
* Distance
* Estimated travel time
* Total estimated price

Allow the user to confirm the booking.

---

### 5. My Rides Page

Display all rides belonging to the logged-in user.

Show:

* Booking ID
* Pickup location
* Destination
* Vehicle type
* Fare
* Booking date
* Ride status

Statuses:

* Pending
* Accepted
* Driver Assigned
* Started
* Completed
* Cancelled

Allow users to cancel rides only when the ride has not started.

---

### 6. Profile Page

Users can:

* View profile
* Update name
* Update phone number
* Update password

---

# DRIVER FEATURES

Create driver authentication and dashboard.

Driver dashboard should show:

* Available ride requests
* Assigned rides
* Completed rides
* Earnings summary

Driver actions:

* Accept ride
* Reject ride
* Start ride
* Complete ride

Only assigned drivers can update their assigned rides.

---

# ADMIN DASHBOARD

Create an admin dashboard with role-based access.

Admin can manage:

### Users

* View all users
* Search users
* Block/unblock users

### Drivers

* View drivers
* Approve drivers
* Block drivers

### Rides

* View all rides
* Filter by status
* Assign driver
* Cancel ride if necessary

### Dashboard Statistics

Display:

* Total users
* Total drivers
* Total rides
* Pending rides
* Completed rides
* Total revenue

---

# BACKEND ARCHITECTURE

Use a clean modular FastAPI architecture.

Suggested structure:

```text
backend/
│
├── app/
│   ├── main.py
│   │
│   ├── database/
│   │   ├── connection.py
│   │   └── base.py
│   │
│   ├── models/
│   │   ├── user.py
│   │   ├── driver.py
│   │   └── ride.py
│   │
│   ├── schemas/
│   │   ├── user.py
│   │   ├── auth.py
│   │   └── ride.py
│   │
│   ├── routers/
│   │   ├── auth.py
│   │   ├── users.py
│   │   ├── rides.py
│   │   ├── drivers.py
│   │   └── admin.py
│   │
│   ├── services/
│   │   └── fare_service.py
│   │
│   ├── dependencies/
│   │   └── auth.py
│   │
│   └── core/
│       ├── config.py
│       └── security.py
│
├── requirements.txt
├── .env
└── .env.example
```

---

# DATABASE MODELS

## User

Fields:

```text
id
full_name
username
email
phone
hashed_password
role
is_active
created_at
```

Roles:

```text
customer
driver
admin
```

---

## Driver

Fields:

```text
id
user_id
vehicle_number
vehicle_type
license_number
is_verified
is_available
created_at
```

---

## Ride

Fields:

```text
id
customer_id
driver_id
pickup_location
destination
vehicle_type
estimated_distance
estimated_duration
estimated_fare
final_fare
status
pickup_time
created_at
updated_at
```

---

# API ENDPOINTS

## Authentication

```text
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/me
POST   /api/auth/logout
```

## Users

```text
GET    /api/users/profile
PUT    /api/users/profile
PUT    /api/users/change-password
```

## Rides

```text
POST   /api/rides
GET    /api/rides
GET    /api/rides/{ride_id}
PUT    /api/rides/{ride_id}/cancel
```

## Drivers

```text
GET    /api/driver/rides
PUT    /api/driver/rides/{ride_id}/accept
PUT    /api/driver/rides/{ride_id}/start
PUT    /api/driver/rides/{ride_id}/complete
```

## Admin

```text
GET    /api/admin/dashboard
GET    /api/admin/users
GET    /api/admin/drivers
GET    /api/admin/rides
PUT    /api/admin/rides/{ride_id}/assign-driver
```

---

# AUTHENTICATION

Implement JWT authentication.

Requirements:

* Hash passwords securely
* Never store plain text passwords
* Generate access tokens after login
* Protect private API routes
* Implement role-based authorization
* Customers cannot access admin routes
* Drivers cannot access admin routes
* Users can only access their own ride data unless they are admins

Use environment variables for:

```env
SECRET_KEY=replace_with_a_long_random_secret
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
```

---

# FARE CALCULATION

Create a fare calculation service.

Example:

```text
Bike:
Base Fare: ₹20
Per KM: ₹8

Auto:
Base Fare: ₹30
Per KM: ₹10

Mini:
Base Fare: ₹50
Per KM: ₹12

Sedan:
Base Fare: ₹80
Per KM: ₹15

SUV:
Base Fare: ₹120
Per KM: ₹20
```

Formula:

```text
Estimated Fare =
Base Fare + (Distance × Price Per KM)
```

Keep fare calculation logic inside a separate service.

---

# FRONTEND STRUCTURE

```text
frontend/
│
├── src/
│   ├── api/
│   │   └── axios.js
│   │
│   ├── components/
│   │   ├── Navbar.jsx
│   │   ├── Footer.jsx
│   │   ├── ProtectedRoute.jsx
│   │   ├── RideCard.jsx
│   │   └── Loader.jsx
│   │
│   ├── pages/
│   │   ├── Home.jsx
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── BookRide.jsx
│   │   ├── MyRides.jsx
│   │   ├── Profile.jsx
│   │   ├── DriverDashboard.jsx
│   │   └── AdminDashboard.jsx
│   │
│   ├── context/
│   │   └── AuthContext.jsx
│   │
│   ├── App.jsx
│   └── main.jsx
│
└── package.json
```

---

# UI/UX REQUIREMENTS

The design should feel like a real startup ride-booking product.

Use:

* Modern typography
* Clean cards
* Rounded buttons
* Smooth transitions
* Loading states
* Error messages
* Empty states
* Responsive layouts
* Mobile-first design

Use a professional color system based around:

* Dark/black navigation
* Bright accent color for booking actions
* White/light backgrounds
* Clear status badges

Do not create a generic tutorial-style UI.

---

# DEVELOPMENT REQUIREMENTS

1. Build frontend and backend as separate applications.
2. Configure CORS correctly between React and FastAPI.
3. Use Axios for API communication.
4. Use SQLAlchemy ORM for MySQL operations.
5. Use Pydantic schemas for request and response validation.
6. Use environment variables for all secrets and database credentials.
7. Add proper error handling.
8. Return meaningful HTTP status codes.
9. Add loading and error states in React.
10. Create reusable React components.
11. Keep the code modular and clean.
12. Add comments only where logic is not obvious.
13. Create `.env.example` without real secrets.
14. Add a comprehensive README with setup instructions.

---

# IMPLEMENTATION ORDER

Build the project in this order:

### Phase 1

* Initialize FastAPI backend
* Configure MySQL
* Create database models
* Implement database connection

### Phase 2

* User registration
* Login
* JWT authentication
* Role-based authorization

### Phase 3

* Ride booking APIs
* Fare calculation
* Ride status management

### Phase 4

* Driver functionality
* Admin APIs and dashboard statistics

### Phase 5

* Initialize React frontend
* Create routing
* Authentication context
* Login and registration UI

### Phase 6

* Build Home page
* Build Book Ride page
* Connect React to FastAPI

### Phase 7

* Build My Rides
* Driver Dashboard
* Admin Dashboard

### Phase 8

* Add validation
* Error handling
* Responsive design
* Test complete user flow

---

# FINAL EXPECTED RESULT

The final application must support this complete flow:

1. User registers.
2. User logs in.
3. User enters pickup and destination.
4. User selects a vehicle.
5. System calculates estimated fare.
6. User confirms ride.
7. Ride is created with `Pending` status.
8. Driver sees available rides.
9. Driver accepts the ride.
10. Admin can monitor and manage everything.
11. Driver starts and completes the ride.
12. Customer can view ride history.

Build the application step by step. Do not generate everything as one huge unstructured file.

Before creating each major module, explain the file structure briefly, then implement it.

Ensure the application runs successfully with:

```bash
# Backend
uvicorn app.main:app --reload

# Frontend
npm run dev
```

The final code should be clean, modular, responsive, secure, and suitable for a full-stack developer portfolio.
