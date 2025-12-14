# React Dashboard

A modern e-commerce analytics dashboard built with React, TypeScript, and Spring Boot. This full-stack application provides real-time business intelligence, order management, and customer analytics for online retail operations.

## 📊 Overview

This dashboard delivers comprehensive e-commerce management capabilities with interactive data visualization, real-time notifications, and streamlined order processing. The application combines a React TypeScript frontend with a Spring Boot backend to create a robust business intelligence platform.

## 🎯 Core Features

### 📈 Analytics & Reporting
- **Sales Trend Analysis** - Visualize revenue patterns over time
- **Category Revenue Breakdown** - Track performance by product categories
- **Order Status Distribution** - Monitor order lifecycle metrics
- **Top Products Dashboard** - Identify best-selling items

### 🛍️ Order Management
- **Orders Management System** - Complete CRUD operations for orders
- **Recent Orders Tracking** - Real-time order status updates
- **Order Status Visualization** - Pie chart breakdown of order states

### 👥 Customer Management
- **Customers Management** - Comprehensive customer database
- **Customer Analytics** - Behavior and purchase pattern analysis

### 📦 Product Management
- **Products Management** - Inventory and catalog management
- **Top Products Ranking** - Automated bestseller identification

### 🔍 Search & Notifications
- **Global Search Bar** - Unified search across all entities
- **Notification Bell** - Real-time alerts and updates

## 🛠️ Technology Stack

### Frontend
- **React 18.3.1** with TypeScript
- **Vite** - Build tool and development server
- **TailwindCSS** - Utility-first styling framework
- **Recharts** - Data visualization library
- **React Router DOM** - Client-side routing
- **Lucide React** - Icon components
- **Date-fns** - Modern date utility library
- **STOMP/SockJS** - WebSocket communication for real-time updates

### Backend
- **Spring Boot** - Java-based backend framework
- **Hibernate** - ORM for database operations
- **MySQL** - Relational database

## 📁 Project Structure

```
React-Dashboard/
├── project/                    # React frontend application
│   ├── src/
│   │   ├── components/         # Reusable UI components
│   │   │   ├── CategoryRevenueChart.tsx    # Revenue by category
│   │   │   ├── CustomersManagement.tsx     # Customer CRUD
│   │   │   ├── MetricCard.tsx              # KPI display cards
│   │   │   ├── NotificationBell.tsx        # Real-time alerts
│   │   │   ├── OrderStatusChart.tsx        # Order distribution
│   │   │   ├── OrdersManagement.tsx        # Order processing
│   │   │   ├── ProductsManagement.tsx      # Product catalog
│   │   │   ├── ProfileMenu.tsx             # User profile
│   │   │   ├── RecentOrders.tsx            # Latest orders list
│   │   │   ├── SalesTrendChart.tsx         # Revenue trends
│   │   │   ├── SearchBar.tsx               # Global search
│   │   │   └── TopProducts.tsx             # Bestsellers
│   │   ├── context/           # React Context providers
│   │   ├── lib/               # Utility functions & shared logic
│   │   ├── pages/             # Route-level page components
│   │   ├── App.tsx            # Root application component
│   │   ├── main.tsx           # Application entry point
│   │   └── index.css          # Global styles
│   ├── package.json           # Frontend dependencies
│   ├── vite.config.ts         # Vite configuration
│   ├── tailwind.config.js     # TailwindCSS configuration
│   └── tsconfig.json          # TypeScript configuration
├── backend/                   # Spring Boot backend
├── .vscode/                   # VS Code settings
├── IMPLEMENTATION_GUIDE.md    # Detailed implementation guide
├── QUICK_START.md             # Quick start instructions
└── run-dev.bat               # Windows development script
```

## 🚀 Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Java JDK 11 or higher
- MySQL 8.0+
- Maven

### Quick Start

1. **Clone the repository**
   ```bash
   git clone https://github.com/JeevanBiradar/React-Dashboard.git
   cd React-Dashboard
   ```

2. **Install frontend dependencies**
   ```bash
   cd project
   npm install
   ```

3. **Configure environment variables**
   ```bash
   # Backend configuration in backend/src/main/resources/application.properties
   spring.datasource.url=jdbc:mysql://localhost:3306/dashboard_db
   spring.datasource.username=your_username
   spring.datasource.password=your_password
   ```

4. **Run backend server**
   ```bash
   cd backend
   ./mvnw spring-boot:run
   ```

5. **Run frontend development server**
   ```bash
   cd project
   npm run dev
   ```

6. **Access the application**
   Open your browser and navigate to `http://localhost:5173`

### Windows Development
Use the provided batch script for streamlined development:
```bash
run-dev.bat
```

## 📖 Documentation

- **Implementation Guide**: See `IMPLEMENTATION_GUIDE.md` for detailed architecture and design decisions
- **Quick Start**: See `QUICK_START.md` for rapid deployment instructions

## 🔧 Available Scripts

### Frontend (`project/` directory)
- `npm run dev` - Start development server
- `npm run build` - Create production build
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run typecheck` - Run TypeScript type checking

### Backend (`backend/` directory)
- `./mvnw spring-boot:run` - Start Spring Boot server
- `./mvnw clean install` - Build and package application

## 🎨 Component Details

### Charts & Analytics
- **SalesTrendChart**: Line chart showing revenue over time
- **CategoryRevenueChart**: Bar chart for category performance
- **OrderStatusChart**: Pie chart displaying order distribution

### Management Interfaces
- **OrdersManagement**: Full order lifecycle management
- **CustomersManagement**: Customer database with CRUD operations
- **ProductsManagement**: Inventory and catalog management

### UI Components
- **MetricCard**: Display KPIs and key metrics
- **RecentOrders**: Real-time order feed
- **TopProducts**: Ranked product performance
- **SearchBar**: Universal search functionality
- **NotificationBell**: WebSocket-powered alerts

## 🤝 Contributing

1. Fork this repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 👨‍💻 Author

**Jeevan Biradar** - *Full Stack Developer*

- GitHub: [@JeevanBiradar](https://github.com/JeevanBiradar)
- Project Link: [https://github.com/JeevanBiradar/React-Dashboard](https://github.com/JeevanBiradar/React-Dashboard)

***

**Built with ❤️ for modern e-commerce analytics**
