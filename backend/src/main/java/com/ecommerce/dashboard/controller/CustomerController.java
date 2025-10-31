package com.ecommerce.dashboard.controller;

import com.ecommerce.dashboard.entity.Customer;
import com.ecommerce.dashboard.repository.CustomerRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/customers")
@RequiredArgsConstructor
@CrossOrigin(origins = "${cors.allowed-origins}")
public class CustomerController {
    
    private final CustomerRepository customerRepository;
    private final SimpMessagingTemplate messagingTemplate;
    
    @GetMapping
    public ResponseEntity<List<Customer>> getAllCustomers() {
        return ResponseEntity.ok(customerRepository.findAll());
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Customer> getCustomerById(@PathVariable String id) {
        return customerRepository.findById(id)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }
    
    @PostMapping
    public ResponseEntity<Customer> createCustomer(@Valid @RequestBody Customer customer) {
        Customer savedCustomer = customerRepository.save(customer);
        
        // Broadcast real-time update
        messagingTemplate.convertAndSend("/topic/customers", 
            new EntityChangeEvent("CREATED", "customer", savedCustomer));
        
        return ResponseEntity.status(HttpStatus.CREATED).body(savedCustomer);
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<Customer> updateCustomer(@PathVariable String id, @RequestBody Customer customer) {
        return customerRepository.findById(id)
            .map(existingCustomer -> {
                if (customer.getFirstName() != null) {
                    existingCustomer.setFirstName(customer.getFirstName());
                }
                if (customer.getLastName() != null) {
                    existingCustomer.setLastName(customer.getLastName());
                }
                if (customer.getEmail() != null) {
                    existingCustomer.setEmail(customer.getEmail());
                }
                if (customer.getPhone() != null) {
                    existingCustomer.setPhone(customer.getPhone());
                }
                if (customer.getLifetimeValue() != null) {
                    existingCustomer.setLifetimeValue(customer.getLifetimeValue());
                }
                if (customer.getTotalOrders() != null) {
                    existingCustomer.setTotalOrders(customer.getTotalOrders());
                }
                
                Customer updated = customerRepository.save(existingCustomer);
                
                // Broadcast real-time update
                messagingTemplate.convertAndSend("/topic/customers", 
                    new EntityChangeEvent("UPDATED", "customer", updated));
                
                return ResponseEntity.ok(updated);
            })
            .orElse(ResponseEntity.notFound().build());
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCustomer(@PathVariable String id) {
        if (customerRepository.existsById(id)) {
            customerRepository.deleteById(id);
            
            // Broadcast real-time update
            messagingTemplate.convertAndSend("/topic/customers", 
                new EntityChangeEvent("DELETED", "customer", id));
            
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
