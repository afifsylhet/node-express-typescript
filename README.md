# Delta Vehicle Booking Service

**Live URL:** [https://node-express-eight-pi.vercel.app/](https://node-express-eight-pi.vercel.app/)

## Overview

Delta Vehicle Booking Service is a comprehensive vehicle rental management system built with Node.js and Express. The application provides a complete backend solution for managing vehicle bookings, user accounts, and authentication with a RESTful API architecture.

## Features

- **User Management**: Complete CRUD operations for user accounts
- **Authentication & Authorization**: Secure JWT-based authentication system with password hashing
- **Vehicle Management**: Full vehicle inventory management with CRUD capabilities
- **Booking System**: Comprehensive booking management for vehicle reservations
- **RESTful API**: Well-structured API endpoints following REST principles
- **Database Integration**: PostgreSQL database for reliable data persistence
- **Security**: Password encryption using bcryptjs and JWT token-based authentication
- **Type Safety**: Built with TypeScript for enhanced code quality and maintainability

## Technology Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js v5.2.1
- **Language**: TypeScript v5.9.3
- **Database**: PostgreSQL
- **Database Driver**: pg (node-postgres) v8.16.3

### Authentication & Security
- **JWT**: jsonwebtoken v9.0.3
- **Password Hashing**: bcryptjs v3.0.3

### Development Tools
- **Environment Variables**: dotenv v17.2.3
- **Development Server**: tsx v4.21.0 (with watch mode)
- **Deployment**: Vercel

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- PostgreSQL database
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd node_express
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   
   Create a `.env` file in the root directory and add the following:
   ```env
   PORT=5000
   DATABASE_URL=your_postgresql_connection_string
   JWT_SECRET=your_secret_key
   ```

4. **Build the project**
   ```bash
   npm run build
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

The server will start running on `http://localhost:5000`

## Usage

### API Endpoints

The API is structured with the following main routes:

#### Base URL
```
https://node-express-eight-pi.vercel.app/api/v1
```

#### Authentication
- `POST /api/v1/auth/register` - Register a new user
- `POST /api/v1/auth/login` - User login

#### Users
- `GET /api/v1/users` - Get all users
- `GET /api/v1/users/:id` - Get user by ID
- `POST /api/v1/users` - Create a new user
- `PUT /api/v1/users/:id` - Update user
- `DELETE /api/v1/users/:id` - Delete user

#### Vehicles
- `GET /api/v1/vehicles` - Get all vehicles
- `GET /api/v1/vehicles/:id` - Get vehicle by ID
- `POST /api/v1/vehicles` - Add a new vehicle
- `PUT /api/v1/vehicles/:id` - Update vehicle
- `DELETE /api/v1/vehicles/:id` - Delete vehicle

#### Bookings
- `GET /api/v1/bookings` - Get all bookings
- `GET /api/v1/bookings/:id` - Get booking by ID
- `POST /api/v1/bookings` - Create a new booking
- `PUT /api/v1/bookings/:id` - Update booking
- `DELETE /api/v1/bookings/:id` - Delete booking

### Authentication

Protected routes require a JWT token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

## Project Structure

```
node_express/
├── src/
│   ├── app.ts                  # Express application setup
│   ├── server.ts              # Server entry point
│   ├── config/
│   │   ├── db.ts              # Database configuration
│   │   └── index.ts           # Config exports
│   ├── middleware/
│   │   └── auth.ts            # Authentication middleware
│   ├── modules/
│   │   ├── auth/              # Authentication module
│   │   ├── bookings/          # Bookings module
│   │   ├── users/             # Users module
│   │   └── vehicles/          # Vehicles module
│   └── typesExpress/
│       └── index.d.ts         # Type definitions
├── package.json
├── tsconfig.json
├── vercel.json
└── README.md
```

## Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Compile TypeScript to JavaScript
- `npm test` - Run tests (to be configured)

## Deployment

The application is deployed on Vercel. Any commits to the main branch will automatically trigger a new deployment.

## License

ISC

## Contact

For any queries or support, please contact the development team.

---

**Last Updated:** January 2026
