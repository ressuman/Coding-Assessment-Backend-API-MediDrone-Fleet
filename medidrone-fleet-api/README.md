# 🚁 MediDrone Fleet API

A comprehensive backend API for managing drones and medication deliveries in a health logistics system. Built with TypeScript, Express, Prisma ORM, and PostgreSQL, featuring automated business rule enforcement, image uploads, and comprehensive documentation.

## 📋 Table of Contents

- [Features](#-features)
- [Technology Stack](#-technology-stack)
- [Prerequisites](#-prerequisites)
- [Installation & Setup](#-installation--setup)
- [Environment Variables](#-environment-variables)
- [Database Setup](#-database-setup)
- [Running the Application](#-running-the-application)
- [API Documentation](#-api-documentation)
- [Testing](#-testing)
- [Project Structure](#-project-structure)
- [Key Features & Constraints](#-key-features--constraints)
- [Error Handling](#-error-handling)
- [Contributing](#-contributing)
- [License](#-license)
- [Contact](#-contact)

## 🚀 Features

### Core Functionality

- **Drone Fleet Management** - Complete CRUD operations for drone inventory
- **Medication Tracking** - Comprehensive medication inventory with image support
- **Automated Loading System** - Smart medication loading with business rule enforcement
- **Battery Monitoring** - Real-time battery level tracking with safety thresholds
- **State Management** - Full drone state machine implementation
- **Image Upload** - Cloudinary integration for medication images

### Advanced Features

- **Soft Delete System** - Audit trail with data recovery capability
- **Comprehensive Validation** - Zod schema validation for all endpoints
- **Error Handling** - Structured error responses with Prisma error mapping
- **Security** - Input sanitization, CORS, and helmet protection
- **Documentation** - Interactive Swagger/OpenAPI documentation
- **Testing Suite** - Jest unit and integration tests

## 🛠 Technology Stack

### Backend

- **Runtime**: Node.js
- **Language**: TypeScript
- **Framework**: Express.js
- **ORM**: Prisma
- **Database**: PostgreSQL (Neon)

### Validation & Security

- **Validation**: Zod schema validation
- **Security**: Helmet, CORS, input sanitization
- **File Upload**: Multer with Cloudinary integration

### Development

- **Testing**: Jest, Supertest
- **Documentation**: Swagger UI, OpenAPI 3.0
- **Build Tool**: TypeScript Compiler
- **Environment Management**: dotenv

## 📋 Prerequisites

Before running this project, ensure you have the following installed:

- **Node.js** (v18 or higher)
- **npm** or **yarn**
- **PostgreSQL** database (or Neon serverless PostgreSQL)
- **Cloudinary** account for image storage

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd medidrone-fleet-api
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Configuration

Create `.env` file in the root directory:

```bash
cp .env.example .env
```

### 4. Database Setup

```bash
# Generate Prisma client
npm run prisma:generate

# Run database migrations
npm run prisma:migrate

# Seed the database with sample data
npm run prisma:seed
```

### 5. Test Database Connection

```bash
npm run test:connection
```

## 🔧 Environment Variables

Configure your `.env` file with the following variables:

```env
# Database
DATABASE_URL="postgresql://user:password@host:port/database?sslmode=require"

# Server
NODE_ENV=development
HOST=localhost
PORT=4766
HOST_URL=http://localhost:4766

# Cloudinary (for image uploads)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### Test Environment

Create `.env.test` for testing:

```env
DATABASE_URL="postgresql://test_user:test_password@test_host:port/test_database"
NODE_ENV=test
```

## 🗄 Database Setup

### Prisma Schema Features

- **Soft Deletes** - `deletedAt` timestamp for audit trails
- **Precision Decimals** - Weight measurements with decimal precision
- **Enums** - Drone models and states as database enums
- **Indexes** - Optimized query performance
- **Relations** - Proper one-to-many relationships

### Database Commands

```bash
# Generate Prisma client
npm run prisma:generate

# Create and run migrations
npm run prisma:migrate

# Reset database (development)
npm run prisma:reset

# Open Prisma Studio
npm run prisma:studio

# Seed database
npm run db:seed
```

## 🚀 Running the Application

### Development Mode

```bash
npm run dev
```

Server starts at: `http://localhost:4766`

### Production Build

```bash
npm run build
npm start
```

### Available Scripts

```bash
npm run dev          # Development server with hot reload
npm run build        # Build TypeScript to JavaScript
npm run start        # Start production server
npm test            # Run all tests
npm run test:watch  # Run tests in watch mode
npm run test:coverage # Run tests with coverage report
```

## 📚 API Documentation

### Interactive Documentation

Access the full interactive API documentation at:

```
http://localhost:4766/api-docs
```

### OpenAPI Specification

Raw OpenAPI spec available at:

```
http://localhost:4766/api-docs.json
```

### API Endpoints Overview

#### 🚁 Drone Management (`/api/drones`)

| Method | Endpoint                       | Description                      |
| ------ | ------------------------------ | -------------------------------- |
| GET    | `/drones`                      | List all drones with pagination  |
| POST   | `/drones`                      | Register new drone               |
| GET    | `/drones/available`            | Get available drones for loading |
| GET    | `/drones/:droneId`             | Get drone by ID                  |
| PUT    | `/drones/:droneId`             | Update drone details             |
| DELETE | `/drones/:droneId`             | Soft delete drone                |
| PATCH  | `/drones/:droneId/state`       | Update drone state               |
| PATCH  | `/drones/:droneId/battery`     | Update battery level             |
| GET    | `/drones/:droneId/battery`     | Get battery level                |
| GET    | `/drones/:droneId/medications` | Get loaded medications           |
| POST   | `/drones/:droneId/load`        | Load medications onto drone      |

#### 💊 Medication Management (`/api/medications`)

| Method | Endpoint                            | Description                     |
| ------ | ----------------------------------- | ------------------------------- |
| GET    | `/medications`                      | List medications with filtering |
| POST   | `/medications`                      | Register new medication         |
| GET    | `/medications/code/:code`           | Get medication by code          |
| GET    | `/medications/:medicationId`        | Get medication by ID            |
| PUT    | `/medications/:medicationId`        | Update medication               |
| DELETE | `/medications/:medicationId`        | Soft delete medication          |
| PATCH  | `/medications/:medicationId/unload` | Unload from drone               |
| PATCH  | `/medications/:medicationId/assign` | Assign to drone                 |

#### ❤️ Health Check

- `GET /api/health` - API status check

## 🧪 Testing

### Run Test Suite

```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Run specific test files
npm run test:drone
npm run test:medication

# Watch mode
npm run test:watch
```

### Test Features

- **Unit Tests** - Service layer testing
- **Integration Tests** - API endpoint testing
- **Database Tests** - Prisma operations testing
- **Error Handling** - Validation and error response testing

## 📁 Project Structure

```
medidrone-fleet-api/
├── 📁 prisma/
│   ├── 📁 migrations/          # Database migrations
│   ├── schema.prisma          # Database schema
│   └── seed.ts               # Database seed data
├── 📁 src/
│   ├── 📁 config/             # Configuration files
│   │   ├── cloudinary.config.ts
│   │   ├── db.test-connection.ts
│   │   ├── env.ts
│   │   ├── prisma.client.ts
│   │   └── swagger.ts
│   ├── 📁 controllers/        # Route controllers
│   │   ├── drone.controller.ts
│   │   └── medication.controller.ts
│   ├── 📁 middlewares/        # Custom middleware
│   │   ├── asyncHandler.ts
│   │   ├── errorHandler.ts
│   │   ├── upload.middleware.ts
│   │   ├── validateImage.middleware.ts
│   │   └── validateRequest.ts
│   ├── 📁 models/             # Zod validation schemas
│   │   ├── drone.model.ts
│   │   └── medication.model.ts
│   ├── 📁 routes/             # Express routes
│   │   ├── drone.routes.ts
│   │   ├── index.ts
│   │   └── medication.routes.ts
│   ├── 📁 services/           # Business logic
│   │   ├── cloudinary.service.ts
│   │   ├── drone.service.ts
│   │   └── medication.service.ts
│   ├── 📁 tests/              # Test files
│   │   ├── drone.test.ts
│   │   ├── medication.test.ts
│   │   └── setup.ts
│   ├── 📁 utils/              # Utility functions
│   │   └── apiResponse.ts
│   ├── index.ts               # Application entry point
│   └── server.ts              # Server configuration
├── .env                       # Environment variables
├── .env.test                  # Test environment variables
├── jest.config.js            # Jest configuration
├── package.json              # Dependencies and scripts
├── tsconfig.json             # TypeScript configuration
└── README.md                 # This file
```

## 🔐 Key Features & Constraints

### 🚁 Drone Constraints

#### Weight Limits

- **Maximum**: 500 grams
- **Precision**: 1 decimal place
- **Validation**: Positive numbers only

#### Battery Management

- **Range**: 0-100% (integers only)
- **Loading Threshold**: ≥25% required for loading
- **Default**: 100% on registration

#### State Machine

```
IDLE → LOADING → LOADED → DELIVERING → DELIVERED → RETURNING → IDLE
```

#### Serial Numbers

- **Auto-generation**: CUID if not provided
- **Uniqueness**: Guaranteed unique across fleet
- **Length**: Max 100 characters

### 💊 Medication Constraints

#### Naming & Coding

- **Name Pattern**: `[A-Za-z0-9_-]+` (letters, numbers, hyphens, underscores)
- **Code Pattern**: `[A-Z0-9_]+` (uppercase letters, numbers, underscores only)
- **Uniqueness**: Codes must be globally unique

#### Weight Specifications

- **Precision**: 2 decimal places (pharmaceutical standard)
- **Maximum**: 99,999.99 grams
- **Validation**: Positive numbers only

#### Image Requirements

- **Required**: All medications must have images
- **Formats**: URL, base64, or file upload
- **File Types**: JPEG, PNG, GIF, WebP
- **Size Limit**: 5MB per image

### 🔄 Business Rules

#### Loading Operations

1. **Battery Check**: Drone battery ≥ 25%
2. **State Check**: Drone must be IDLE or LOADING
3. **Weight Check**: Total load ≤ drone weight limit
4. **Availability**: Medications must not be assigned elsewhere
5. **Auto State Change**: LOADING → LOADED after successful load

#### Soft Delete System

- **Audit Trail**: `deletedAt` timestamps
- **Data Recovery**: Records preserved in database
- **Query Filtering**: Automatic exclusion of deleted records
- **Regulatory Compliance**: Meets healthcare data requirements

## 🛡 Error Handling

### Structured Error Responses

```json
{
  "success": false,
  "message": "Error description",
  "error": {
    "code": "P2002",
    "details": "Additional error context"
  },
  "statusCode": 400
}
```

### Error Types Handled

- **Validation Errors** - Zod schema violations
- **Prisma Errors** - Database operations
- **Business Rule Violations** - Loading constraints
- **File Upload Errors** - Image validation
- **Authentication Errors** - Future implementation

### Prisma Error Mapping

- `P2002` - Unique constraint violation
- `P2025` - Record not found
- `P2003` - Foreign key constraint failed
- `P1012` - Schema validation error

## 🤝 Contributing

### Development Workflow

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

### Code Standards

- **TypeScript**: Strict mode enabled
- **ESLint**: Code formatting and linting
- **Prettier**: Consistent code style
- **Testing**: Write tests for new features
- **Documentation**: Update README and Swagger docs

## 📄 License

This project is licensed under the ISC License - see the [LICENSE](LICENSE) file for details.

## 📞 Contact

### Author

**Richard Essuman**
📧 Email: <ressuman001@gmail.com>
💼 GitHub: [@ressuman](https://github.com/ressuman)

### Project Links

- **Repository**: [GitHub Repository URL]
- **Issues**: [GitHub Issues]
- **Documentation**: [Swagger UI](http://localhost:4766/api-docs)
- **API Base URL**: `http://localhost:4766/api`

## 🚀 Quick Start

### 1. Register a Drone

```bash
curl -X POST http://localhost:4766/api/drones \
  -H "Content-Type: application/json" \
  -d '{
    "model": "Heavyweight",
    "weightLimit": 500.0,
    "batteryCapacity": 100
  }'
```

### 2. Register a Medication

```bash
curl -X POST http://localhost:4766/api/medications \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Aspirin-500mg",
    "weight": 50.25,
    "code": "ASP_500_MG",
    "image": "https://example.com/aspirin.jpg"
  }'
```

### 3. Load Medications

```bash
curl -X POST http://localhost:4766/api/drones/{droneId}/load \
  -H "Content-Type: application/json" \
  -d '{
    "medicationIds": ["medication-uuid-1", "medication-uuid-2"]
  }'
```

### 4. Check Available Drones

```bash
curl http://localhost:4766/api/drones/available?minBattery=25
```

---

<div align="center">

**Built with ❤️ for health logistics innovation**

_Making medication delivery safer and more efficient_

</div>
