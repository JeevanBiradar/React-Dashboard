package com.ecommerce.dashboard.controller;

import com.ecommerce.dashboard.entity.OrderItem;
import com.ecommerce.dashboard.repository.OrderItemRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/order-items")
@RequiredArgsConstructor
@CrossOrigin(origins = "${cors.allowed-origins}")
public class OrderItemController {
    
    private final OrderItemRepository orderItemRepository;
    private final SimpMessagingTemplate messagingTemplate;
    
    @GetMapping
    public ResponseEntity<List<OrderItem>> getAllOrderItems() {
        return ResponseEntity.ok(orderItemRepository.findAll());
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<OrderItem> getOrderItemById(@PathVariable String id) {
        return orderItemRepository.findById(id)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }
    
    @PostMapping
    public ResponseEntity<OrderItem> createOrderItem(@Valid @RequestBody OrderItem orderItem) {
        OrderItem savedOrderItem = orderItemRepository.save(orderItem);
        
        // Broadcast real-time update
        messagingTemplate.convertAndSend("/topic/order-items", 
            new EntityChangeEvent("CREATED", "orderItem", savedOrderItem));
        
        return ResponseEntity.status(HttpStatus.CREATED).body(savedOrderItem);
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<OrderItem> updateOrderItem(@PathVariable String id, @RequestBody OrderItem orderItem) {
        return orderItemRepository.findById(id)
            .map(existingOrderItem -> {
                if (orderItem.getOrderId() != null) {
                    existingOrderItem.setOrderId(orderItem.getOrderId());
                }
                if (orderItem.getProductId() != null) {
                    existingOrderItem.setProductId(orderItem.getProductId());
                }
                if (orderItem.getQuantity() != null) {
                    existingOrderItem.setQuantity(orderItem.getQuantity());
                }
                if (orderItem.getPricePerUnit() != null) {
                    existingOrderItem.setPricePerUnit(orderItem.getPricePerUnit());
                }
                if (orderItem.getSubtotal() != null) {
                    existingOrderItem.setSubtotal(orderItem.getSubtotal());
                }
                
                OrderItem updated = orderItemRepository.save(existingOrderItem);
                
                // Broadcast real-time update
                messagingTemplate.convertAndSend("/topic/order-items", 
                    new EntityChangeEvent("UPDATED", "orderItem", updated));
                
                return ResponseEntity.ok(updated);
            })
            .orElse(ResponseEntity.notFound().build());
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteOrderItem(@PathVariable String id) {
        if (orderItemRepository.existsById(id)) {
            orderItemRepository.deleteById(id);
            
            // Broadcast real-time update
            messagingTemplate.convertAndSend("/topic/order-items", 
                new EntityChangeEvent("DELETED", "orderItem", id));
            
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
