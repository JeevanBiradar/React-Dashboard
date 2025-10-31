# Quick Start Guide 🚀

## What's New?

Your React Dashboard now has a **COMPLETE CRUD ADMIN PANEL** with **REAL-TIME WEBSOCKET UPDATES**!

## Run the Application

### Backend
```bash
cd d:\React-Dashboard\backend
mvn spring-boot:run
```
Runs on: http://localhost:8080

### Frontend
```bash
cd d:\React-Dashboard\project
npm run dev
```
Runs on: http://localhost:5173

## Access Points

- **Dashboard**: http://localhost:5173/
- **Admin Panel**: http://localhost:5173/admin

## Try This! 

1. Open **Dashboard** in one browser tab
2. Open **Admin Panel** in another tab
3. **Create/Edit/Delete** a product in Admin Panel
4. **Watch the Dashboard update in REAL-TIME!** ✨

No refresh needed - it's all automatic!

## What You Can Do in Admin Panel

### Products Tab
- ✅ Create new products
- ✅ Edit existing products (name, category, price, stock, image)
- ✅ Delete products
- ✅ See changes instantly

### Customers Tab  
- ✅ Create new customers
- ✅ Edit customer info (name, email, phone, lifetime value)
- ✅ Delete customers
- ✅ Track order history

### Orders Tab
- ✅ Create new orders
- ✅ Edit order status (Pending → Processing → Shipped → Delivered)
- ✅ Update shipping address
- ✅ Delete orders

## Architecture

```
Admin Panel (CRUD) → Spring Boot API → Database
                          ↓
                    WebSocket Broadcast
                          ↓
                All Connected Clients (Dashboard, Admin)
```

## Need More Details?

Check out `IMPLEMENTATION_GUIDE.md` for complete documentation!

---

**Enjoy your real-time admin panel!** 🎉
