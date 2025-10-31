package com.ecommerce.dashboard.config;

import com.ecommerce.dashboard.entity.Customer;
import com.ecommerce.dashboard.entity.Order;
import com.ecommerce.dashboard.entity.OrderItem;
import com.ecommerce.dashboard.entity.Product;
import com.ecommerce.dashboard.repository.CustomerRepository;
import com.ecommerce.dashboard.repository.OrderItemRepository;
import com.ecommerce.dashboard.repository.OrderRepository;
import com.ecommerce.dashboard.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {
    
    private final ProductRepository productRepository;
    private final CustomerRepository customerRepository;
    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final Random random = new Random();
    
    @Override
    public void run(String... args) {
        // Only seed if database is empty OR if order items are missing
        long productCount = productRepository.count();
        long orderItemCount = orderItemRepository.count();
        
        System.out.println("Database counts - Products: " + productCount + ", OrderItems: " + orderItemCount);
        
        if (productCount == 0 || orderItemCount == 0) {
            System.out.println("Seeding database with sample data...");
            
            if (productCount == 0) {
                seedProducts();
            }
            if (productCount == 0) {
                seedCustomers();
            }
            if (productCount == 0) {
                seedOrders();
            }
            
            // Always run order items seeding if they're missing
            if (orderItemCount == 0) {
                System.out.println("Order items are empty, seeding them now...");
                seedOrderItems();
            }
            
            System.out.println("Database seeding completed!");
        }
    }
    
    private void seedProducts() {
        List<Product> products = new ArrayList<>();
        String[] categories = {"Electronics", "Clothing", "Books", "Home & Garden", "Sports"};
        String[][] productNames = {
            {"Laptop", "Smartphone", "Tablet", "Headphones", "Smart Watch"},
            {"T-Shirt", "Jeans", "Jacket", "Sneakers", "Dress"},
            {"Novel", "Cookbook", "Biography", "Science Fiction", "Self-Help"},
            {"Sofa", "Table Lamp", "Curtains", "Rug", "Plant Pot"},
            {"Tennis Racket", "Yoga Mat", "Dumbbells", "Running Shoes", "Bicycle"}
        };
        
        for (int i = 0; i < categories.length; i++) {
            for (int j = 0; j < productNames[i].length; j++) {
                Product product = new Product();
                product.setName(productNames[i][j]);
                product.setCategory(categories[i]);
                product.setPrice(BigDecimal.valueOf(20 + random.nextInt(500)));
                product.setStockLevel(random.nextInt(100) + 10);
                product.setImageUrl("https://via.placeholder.com/150");
                products.add(product);
            }
        }
        
        productRepository.saveAll(products);
        System.out.println("Seeded " + products.size() + " products");
    }
    
    private void seedCustomers() {
        List<Customer> customers = new ArrayList<>();
        String[] firstNames = {"John", "Jane", "Michael", "Emily", "David", "Sarah", "Robert", "Lisa", "James", "Emma"};
        String[] lastNames = {"Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez"};
        
        for (int i = 0; i < 50; i++) {
            Customer customer = new Customer();
            customer.setFirstName(firstNames[random.nextInt(firstNames.length)]);
            customer.setLastName(lastNames[random.nextInt(lastNames.length)]);
            customer.setEmail(customer.getFirstName().toLowerCase() + "." + customer.getLastName().toLowerCase() + i + "@example.com");
            customer.setPhone("+1" + (1000000000L + random.nextInt(900000000)));
            customer.setRegistrationDate(LocalDate.now().minusDays(random.nextInt(365)));
            customer.setLifetimeValue(BigDecimal.valueOf(random.nextInt(5000) + 100));
            customer.setTotalOrders(random.nextInt(20) + 1);
            customers.add(customer);
        }
        
        customerRepository.saveAll(customers);
        System.out.println("Seeded " + customers.size() + " customers");
    }
    
    private void seedOrders() {
        List<Order> orders = new ArrayList<>();
        List<Customer> customers = customerRepository.findAll();
        String[] statuses = {"Pending", "Processing", "Shipped", "Delivered", "Cancelled"};
        
        for (int i = 0; i < 200; i++) {
            Order order = new Order();
            order.setOrderNumber("ORD-" + String.format("%06d", i + 1));
            order.setCustomerId(customers.get(random.nextInt(customers.size())).getId());
            order.setTotalAmount(BigDecimal.valueOf(50 + random.nextInt(950)));
            order.setStatus(statuses[random.nextInt(statuses.length)]);
            order.setOrderDate(LocalDateTime.now().minusDays(random.nextInt(60)));
            order.setShippingAddress("123 Main St, City " + (i + 1) + ", State, ZIP");
            orders.add(order);
        }
        
        orderRepository.saveAll(orders);
        System.out.println("Seeded " + orders.size() + " orders");
    }
    
    private void seedOrderItems() {
        System.out.println("Starting to seed order items...");
        
        List<Order> orders = orderRepository.findAll();
        List<Product> products = productRepository.findAll();
        
        System.out.println("Found " + orders.size() + " orders");
        System.out.println("Found " + products.size() + " products");
        
        if (orders.isEmpty()) {
            System.out.println("ERROR: No orders found! Cannot create order items.");
            return;
        }
        
        if (products.isEmpty()) {
            System.out.println("ERROR: No products found! Cannot create order items.");
            return;
        }
        
        List<OrderItem> orderItems = new ArrayList<>();
        
        for (Order order : orders) {
            // Create 1-5 items per order
            int itemCount = random.nextInt(5) + 1;
            BigDecimal calculatedTotal = BigDecimal.ZERO;
            
            for (int i = 0; i < itemCount; i++) {
                Product product = products.get(random.nextInt(products.size()));
                int quantity = random.nextInt(3) + 1;
                BigDecimal pricePerUnit = product.getPrice();
                BigDecimal subtotal = pricePerUnit.multiply(BigDecimal.valueOf(quantity));
                
                OrderItem orderItem = new OrderItem();
                orderItem.setOrderId(order.getId());
                orderItem.setProductId(product.getId());
                orderItem.setQuantity(quantity);
                orderItem.setPricePerUnit(pricePerUnit);
                orderItem.setSubtotal(subtotal);
                
                orderItems.add(orderItem);
                calculatedTotal = calculatedTotal.add(subtotal);
                
                System.out.println("Created order item: " + orderItem.getProductId() + " - " + subtotal);
            }
            
            // Update order total to match the sum of order items
            order.setTotalAmount(calculatedTotal);
            orderRepository.save(order);
        }
        
        orderItemRepository.saveAll(orderItems);
        System.out.println("Seeded " + orderItems.size() + " order items");
    }
}
