package com.ecommerce.dashboard.controller;

import com.ecommerce.dashboard.entity.Product;
import com.ecommerce.dashboard.repository.ProductRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
@CrossOrigin(origins = "${cors.allowed-origins}")
public class ProductController {
    
    private final ProductRepository productRepository;
    private final SimpMessagingTemplate messagingTemplate;
    
    @GetMapping
    public ResponseEntity<List<Product>> getAllProducts() {
        return ResponseEntity.ok(productRepository.findAll());
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Product> getProductById(@PathVariable String id) {
        return productRepository.findById(id)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }
    
    @PostMapping
    public ResponseEntity<Product> createProduct(@Valid @RequestBody Product product) {
        Product savedProduct = productRepository.save(product);
        
        // Broadcast real-time update
        messagingTemplate.convertAndSend("/topic/products", 
            new EntityChangeEvent("CREATED", "product", savedProduct));
        
        return ResponseEntity.status(HttpStatus.CREATED).body(savedProduct);
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<Product> updateProduct(@PathVariable String id, @RequestBody Product product) {
        return productRepository.findById(id)
            .map(existingProduct -> {
                if (product.getName() != null) {
                    existingProduct.setName(product.getName());
                }
                if (product.getCategory() != null) {
                    existingProduct.setCategory(product.getCategory());
                }
                if (product.getPrice() != null) {
                    existingProduct.setPrice(product.getPrice());
                }
                if (product.getStockLevel() != null) {
                    existingProduct.setStockLevel(product.getStockLevel());
                }
                if (product.getImageUrl() != null) {
                    existingProduct.setImageUrl(product.getImageUrl());
                }
                
                Product updated = productRepository.save(existingProduct);
                
                // Broadcast real-time update
                messagingTemplate.convertAndSend("/topic/products", 
                    new EntityChangeEvent("UPDATED", "product", updated));
                
                return ResponseEntity.ok(updated);
            })
            .orElse(ResponseEntity.notFound().build());
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable String id) {
        if (productRepository.existsById(id)) {
            productRepository.deleteById(id);
            
            // Broadcast real-time update
            messagingTemplate.convertAndSend("/topic/products", 
                new EntityChangeEvent("DELETED", "product", id));
            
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
