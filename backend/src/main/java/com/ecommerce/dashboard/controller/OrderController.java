package com.ecommerce.dashboard.controller;

import com.ecommerce.dashboard.entity.Order;
import com.ecommerce.dashboard.repository.OrderRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
@CrossOrigin(origins = "${cors.allowed-origins}")
public class OrderController {
    
    private final OrderRepository orderRepository;
    private final SimpMessagingTemplate messagingTemplate;
    
    @GetMapping
    public ResponseEntity<List<Order>> getAllOrders() {
        return ResponseEntity.ok(orderRepository.findAll());
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Order> getOrderById(@PathVariable String id) {
        return orderRepository.findById(id)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }
    
    @PostMapping
    public ResponseEntity<Order> createOrder(@Valid @RequestBody Order order) {
        Order savedOrder = orderRepository.save(order);
        
        // Broadcast real-time update
        messagingTemplate.convertAndSend("/topic/orders", 
            new EntityChangeEvent("CREATED", "order", savedOrder));
        
        return ResponseEntity.status(HttpStatus.CREATED).body(savedOrder);
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<Order> updateOrder(@PathVariable String id, @RequestBody Order order) {
        return orderRepository.findById(id)
            .map(existingOrder -> {
                if (order.getOrderNumber() != null) {
                    existingOrder.setOrderNumber(order.getOrderNumber());
                }
                if (order.getCustomerId() != null) {
                    existingOrder.setCustomerId(order.getCustomerId());
                }
                if (order.getTotalAmount() != null) {
                    existingOrder.setTotalAmount(order.getTotalAmount());
                }
                if (order.getStatus() != null) {
                    existingOrder.setStatus(order.getStatus());
                }
                if (order.getOrderDate() != null) {
                    existingOrder.setOrderDate(order.getOrderDate());
                }
                if (order.getShippingAddress() != null) {
                    existingOrder.setShippingAddress(order.getShippingAddress());
                }
                
                Order updated = orderRepository.save(existingOrder);
                
                // Broadcast real-time update
                messagingTemplate.convertAndSend("/topic/orders", 
                    new EntityChangeEvent("UPDATED", "order", updated));
                
                return ResponseEntity.ok(updated);
            })
            .orElse(ResponseEntity.notFound().build());
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteOrder(@PathVariable String id) {
        if (orderRepository.existsById(id)) {
            orderRepository.deleteById(id);
            
            // Broadcast real-time update
            messagingTemplate.convertAndSend("/topic/orders", 
                new EntityChangeEvent("DELETED", "order", id));
            
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }
    
    // Inner class for WebSocket events
    public static class EntityChangeEvent {
        public String action;
        public String entityType;
        public Object data;
        
        public EntityChangeEvent(String action, String entityType, Object data) {
            this.action = action;
            this.entityType = entityType;
            this.data = data;
        }
    }
}
