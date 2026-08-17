# Vehicle Rental Management System — Backend

A robust, enterprise-grade backend for a **Vehicle Rental Management System** built with **NestJS, TypeScript, and SQL**. The system provides comprehensive **role-based access control (RBAC)**, vehicle lifecycle management, booking operations, billing, and financial reporting.

## Features

- **Secure Authentication & RBAC:** JWT-based authentication with role-based permissions tailored for Owners, Financers, Managers, and Clients.
- **Fleet Management:** Complete CRUD operations for vehicles, fleet import/export via CSV/JSON, and real-time availability tracking.
- **Booking Lifecycle:** End-to-end booking workflow from client reservation and validation to pickup (odometer tracking), adjustments (damages/discounts), and closing.
- **Billing & Financial Reporting:** Automated cost calculations based on rental duration, tracking of outstanding payments, and financial summaries for Financers.
- **Admin Overrides & Auditing:** Special override capabilities for Managers and Owners to handle exceptional scenarios.

## Tech Stack

| Category           | Technology                             |
| ------------------ | -------------------------------------- |
| **Framework**      | NestJS (Node.js framework)             |
| **Language**       | TypeScript                             |
| **Database**       | SQL (Relational Database)              |
| **Authentication** | Passport.js with JSON Web Tokens (JWT) |

## Project Structure

```text
src/
├── auth/                 # JWT Strategy, Guards, and Decorators
├── users/                # User management & roles
├── vehicles/             # Vehicle CRUD, import/export, tracking
├── bookings/             # Booking operations, start/close rental, adjustments
├── billing/              # Billing summaries, reporting, and outstanding payments
├── database/             # SQL connection and configuration
└── main.ts               # Application entry point
```

## Getting Started

### Prerequisites

Before running the application, make sure you have:

- Node.js **v18+** recommended.
- An SQL database such as **PostgreSQL** or **MySQL**.
- npm or yarn package manager.

### Installation

#### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/vehicle-rental-backend.git
cd vehicle-rental-backend
```

#### 2. Install Dependencies

```bash
npm install
```

#### 3. Configure Environment Variables

Create a `.env` file in the root directory:

```env
PORT=3000

DB_HOST=localhost
DB_PORT=5432
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_NAME=vehicle_rental_db

JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=1h
JWT_REFRESH_SECRET=your_refresh_secret_key
```

#### 4. Run the Application

**Development mode:**

```bash
npm run start
```

**Watch mode:**

```bash
npm run start:dev
```

**Production mode:**

```bash
npm run start:prod
```

## API Endpoints Reference

### 🔐 Authentication & Roles

| Method | Endpoint        | Description                     | Role                             |
| ------ | --------------- | ------------------------------- | -------------------------------- |
| `POST` | `/auth/login`   | Authenticate user and issue JWT | Owner, Financer, Manager, Client |
| `POST` | `/auth/refresh` | Refresh expired JWT tokens      | Authenticated Users              |

### 🚗 Vehicle Management

| Method   | Endpoint                 | Description                                            | Role             |
| -------- | ------------------------ | ------------------------------------------------------ | ---------------- |
| `POST`   | `/vehicles`              | Add a new vehicle                                      | Owner, Manager   |
| `GET`    | `/vehicles`              | List all vehicles                                      | Owner, Manager   |
| `PATCH`  | `/vehicles/:id`          | Update vehicle details                                 | Owner, Manager   |
| `PATCH`  | `/vehicles/:id/status`   | Update vehicle availability status                     | Owner, Manager   |
| `DELETE` | `/vehicles/:id`          | Soft delete a vehicle                                  | Owner, Manager   |
| `GET`    | `/vehicles/export`       | Export fleet data (CSV/JSON)                           | Authorized Users |
| `POST`   | `/vehicles/import`       | Import fleet data (CSV/JSON)                           | Authorized Users |
| `GET`    | `/vehicles/available`    | View currently available vehicles                      | Client           |
| `GET`    | `/vehicles/out`          | View vehicles currently rented out                     | Authorized Users |
| `GET`    | `/vehicles/:id/bookings` | View booking history for a vehicle within a date range | Authorized Users |

### 📅 Booking & Rental Operations

| Method   | Endpoint                    | Description                                       | Role             |
| -------- | --------------------------- | ------------------------------------------------- | ---------------- |
| `POST`   | `/bookings`                 | Create a new booking                              | Client           |
| `PATCH`  | `/bookings/:id`             | Modify an existing booking                        | Authorized Users |
| `DELETE` | `/bookings/:id`             | Cancel a booking                                  | Authorized Users |
| `PATCH`  | `/bookings/:id/start`       | Log starting odometer and set status to Active    | Admin            |
| `PATCH`  | `/bookings/:id/close`       | Log return odometer and finalize billing          | Admin            |
| `PATCH`  | `/bookings/:id/adjustments` | Apply discounts or damage costs                   | Owner, Financer  |
| `GET`    | `/clients/bookings`         | View client's booking history and active bookings | Client           |

### 💰 Billing & Reporting

| Method  | Endpoint              | Description                                              | Role             |
| ------- | --------------------- | -------------------------------------------------------- | ---------------- |
| `GET`   | `/bookings/export`    | Export booking data for a specific date range (CSV/JSON) | Authorized Users |
| `GET`   | `/billing/summary`    | View income, outstanding payments, and vehicle breakdown | Financer         |
| `PATCH` | `/admin/override/:id` | Override vehicle availability or booking status          | Owner, Manager   |

## License

This project is licensed under the **MIT License**.
