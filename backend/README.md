# E-Commerce Dashboard Backend

Spring Boot REST API for E-Commerce Dashboard with PostgreSQL database.

## Prerequisites

- Java 17 or higher
- Maven 3.6+
- PostgreSQL 12+

## Database Setup

1. **Install PostgreSQL** and create a database:
```sql
CREATE DATABASE ecommerce_dashboard;
```

2. **Update database credentials** in `src/main/resources/application.properties`:
```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/ecommerce_dashboard
spring.datasource.username=postgres
spring.datasource.password=your_password_here
```

## Running the Application

### Option 1: Using Maven

```bash
# Navigate to backend directory
cd backend

# Run the application
mvn spring-boot:run
```

### Option 2: Using Maven Wrapper (if available)

```bash
./mvnw spring-boot:run
```

### Option 3: Build and Run JAR

```bash
mvn clean package
java -jar target/dashboard-backend-1.0.0.jar
```

## API Endpoints

The application runs on `http://localhost:8080`

### Available Endpoints:

- **GET** `/api/health` - Health check
- **GET** `/api/orders` - Get all orders
- **GET** `/api/customers` - Get all customers
- **GET** `/api/products` - Get all products
- **GET** `/api/dashboard` - Get all dashboard data at once

## Features

- ✅ Spring Boot 3.2.0
- ✅ PostgreSQL Database
- ✅ JPA/Hibernate ORM
- ✅ RESTful API
- ✅ CORS Configuration
- ✅ Automatic Data Seeding
- ✅ Lombok for cleaner code

## Database Schema

### Tables:
- **products** - Product catalog
- **customers** - Customer information
- **orders** - Order records
- **order_items** - Order line items

## Sample Data

The application automatically seeds sample data on first run:
- 25 Products across 5 categories
- 50 Customers
- 200 Orders

## CORS Configuration

By default, the API allows requests from `http://localhost:5173` (Vite React dev server).

To add more origins, update `application.properties`:
```properties
cors.allowed-origins=http://localhost:5173,http://localhost:3000
```
