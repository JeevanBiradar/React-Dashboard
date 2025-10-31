package com.ecommerce.dashboard.controller;

import java.math.BigDecimal;
import java.util.List;
import com.ecommerce.dashboard.entity.OrderItem;
import com.ecommerce.dashboard.entity.Product;
import com.ecommerce.dashboard.repository.CustomerRepository;
import com.ecommerce.dashboard.repository.OrderItemRepository;
import com.ecommerce.dashboard.repository.OrderRepository;
import com.ecommerce.dashboard.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@CrossOrigin(origins = "${cors.allowed-origins}")


public class DashboardController {
    
    private final OrderRepository orderRepository;
    private final CustomerRepository customerRepository;
    private final ProductRepository productRepository;
    private final OrderItemRepository orderItemRepository;
    
    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, Object>> getDashboardData() {
        Map<String, Object> dashboardData = new HashMap<>();
        dashboardData.put("orders", orderRepository.findAll());
        dashboardData.put("customers", customerRepository.findAll());
        dashboardData.put("products", productRepository.findAll());
        dashboardData.put("orderItems", orderItemRepository.findAll());
        return ResponseEntity.ok(dashboardData);
    }
    @GetMapping("/dashboard/sales")
public ResponseEntity<List<Map<String, Object>>> getProductSales() {
    List<Map<String, Object>> productSales = new ArrayList<>();
    List<Product> products = productRepository.findAll();
    List<OrderItem> orderItems = orderItemRepository.findAll();
    
    for (Product product : products) {
        int totalSold = orderItems.stream()
            .filter(item -> item.getProductId().equals(product.getId()))
            .mapToInt(OrderItem::getQuantity)
            .sum();
        
        if (totalSold > 0) { // Only include products that have been sold
            Map<String, Object> productData = new HashMap<>();
            productData.put("id", product.getId());
            productData.put("name", product.getName());
            productData.put("category", product.getCategory());
            productData.put("totalSold", totalSold);
            productData.put("revenue", orderItems.stream()
                .filter(item -> item.getProductId().equals(product.getId()))
                .map(OrderItem::getSubtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add));
                
            productSales.add(productData);
        }
    }
    
    // Sort by total sold (descending)
    productSales.sort((a, b) -> 
        ((Integer)b.get("totalSold")).compareTo((Integer)a.get("totalSold"))
    );
    
    return ResponseEntity.ok(productSales);
}
    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> health() {
        Map<String, String> response = new HashMap<>();
        response.put("status", "UP");
        response.put("message", "Dashboard API is running");
        return ResponseEntity.ok(response);
    }
}
