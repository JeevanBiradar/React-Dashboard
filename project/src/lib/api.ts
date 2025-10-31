const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';
const API_PREFIX = '/api';

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  stockLevel: number;
  imageUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  registrationDate: string;
  lifetimeValue: number;
  totalOrders: number;
  createdAt: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  totalAmount: number;
  status: string;
  orderDate: string;
  shippingAddress: string;
  orderItems: OrderItem[];
  customer?: Customer;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  quantity: number;
  pricePerUnit: number;
  subtotal: number;
  createdAt: string;
}

export interface DashboardData {
  orders: Order[];
  customers: Customer[];
  products: Product[];
  orderItems: OrderItem[];
}

class ApiService {
  private async fetchAPI<T>(endpoint: string): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    console.log(`Fetching from: ${url}`);
    
    try {
      const response = await fetch(url);
      console.log(`Response status for ${url}:`, response.status, response.statusText);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error(`API Error (${url}):`, response.status, response.statusText, errorText);
        throw new Error(`API Error (${response.status}): ${response.statusText} - ${errorText}`);
      }
      
      const data = await response.json();
      console.log(`Data from ${url}:`, data);
      return data;
    } catch (error) {
      console.error(`Error fetching ${url}:`, error);
      throw error;
    }
  }

  async getOrders(): Promise<Order[]> {
    return this.fetchAPI<Order[]>(`${API_PREFIX}/orders`);
  }

  async getOrder(id: string): Promise<Order> {
    const order = await this.fetchAPI<Order>(`${API_PREFIX}/orders/${id}`);
    if (order) {
      const orderItems = await this.getOrderItemsByOrderId(id);
      return { ...order, orderItems };
    }
    return order;
  }

  async getCustomers(): Promise<Customer[]> {
    return this.fetchAPI<Customer[]>(`${API_PREFIX}/customers`);
  }

  async getProducts(): Promise<Product[]> {
    return this.fetchAPI<Product[]>(`${API_PREFIX}/products`);
  }

  async getProduct(id: string): Promise<Product> {
    return this.fetchAPI<Product>(`${API_PREFIX}/products/${id}`);
  }

  async getDashboardData(): Promise<DashboardData> {
    return this.fetchAPI<DashboardData>(`${API_PREFIX}/dashboard`);
  }

  async getProductSales(): Promise<Array<{
    id: string;
    name: string;
    category: string;
    totalSold: number;
    revenue: number;
  }>> {
    return this.fetchAPI(`${API_PREFIX}/dashboard/sales`);
  }

  async healthCheck(): Promise<{ status: string; message: string }> {
    return this.fetchAPI(`${API_PREFIX}/health`);
  }

  async updateProduct(id: string, product: Partial<Product>): Promise<Product> {
    const response = await fetch(`${API_BASE_URL}${API_PREFIX}/products/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(product),
    });

    if (!response.ok) {
      throw new Error(`Failed to update product: ${response.statusText}`);
    }

    return response.json();
  }

  async deleteProduct(id: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}${API_PREFIX}/products/${id}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      throw new Error(`Failed to delete product: ${response.statusText}`);
    }
  }

  async createProduct(product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<Product> {
    const response = await fetch(`${API_BASE_URL}${API_PREFIX}/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(product),
    });

    if (!response.ok) {
      throw new Error(`Failed to create product: ${response.statusText}`);
    }

    return response.json();
  }

  // Customer CRUD operations
  async createCustomer(customer: Omit<Customer, 'id' | 'createdAt'>): Promise<Customer> {
    const response = await fetch(`${API_BASE_URL}${API_PREFIX}/customers`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(customer),
    });

    if (!response.ok) {
      throw new Error(`Failed to create customer: ${response.statusText}`);
    }

    return response.json();
  }

  async updateCustomer(id: string, customer: Partial<Customer>): Promise<Customer> {
    const response = await fetch(`${API_BASE_URL}${API_PREFIX}/customers/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(customer),
    });

    if (!response.ok) {
      throw new Error(`Failed to update customer: ${response.statusText}`);
    }

    return response.json();
  }

  async deleteCustomer(id: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}${API_PREFIX}/customers/${id}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      throw new Error(`Failed to delete customer: ${response.statusText}`);
    }
  }

  // Order CRUD operations
  async createOrder(order: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>): Promise<Order> {
    // First create the order without items
    const orderWithoutItems = { ...order, orderItems: undefined };
    const response = await fetch(`${API_BASE_URL}${API_PREFIX}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(orderWithoutItems),
    });

    if (!response.ok) {
      throw new Error(`Failed to create order: ${response.statusText}`);
    }

    const createdOrder = await response.json();
    
    // Then create order items if they exist
    if (order.orderItems && order.orderItems.length > 0) {
      const orderItemsPromises = order.orderItems.map(item => 
        this.createOrderItem({
          ...item,
          orderId: createdOrder.id,
          pricePerUnit: item.pricePerUnit || 0, // Ensure pricePerUnit is set
          subtotal: (item.pricePerUnit || 0) * (item.quantity || 1) // Calculate subtotal if not provided
        })
      );
      
      await Promise.all(orderItemsPromises);
    }
    
    return this.getOrder(createdOrder.id);
  }

  async updateOrder(id: string, order: Partial<Order>): Promise<Order> {
    const response = await fetch(`${API_BASE_URL}${API_PREFIX}/orders/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(order),
    });

    if (!response.ok) {
      throw new Error(`Failed to update order: ${response.statusText}`);
    }

    return response.json();
  }

  async deleteOrder(id: string): Promise<void> {
    // First delete order items
    const orderItems = await this.getOrderItemsByOrderId(id);
    await Promise.all(orderItems.map(item => this.deleteOrderItem(item.id)));
    
    // Then delete the order
    const response = await fetch(`${API_BASE_URL}${API_PREFIX}/orders/${id}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      throw new Error(`Failed to delete order: ${response.statusText}`);
    }
  }

  // OrderItem CRUD operations
  async getOrderItems(): Promise<OrderItem[]> {
    return this.fetchAPI<OrderItem[]>(`${API_PREFIX}/order-items`);
  }

  async getOrderItemsByOrderId(orderId: string): Promise<OrderItem[]> {
    const allItems = await this.getOrderItems();
    return allItems.filter(item => item.orderId === orderId);
  }

  async createOrderItem(orderItem: Omit<OrderItem, 'id' | 'createdAt'>): Promise<OrderItem> {
    const response = await fetch(`${API_BASE_URL}${API_PREFIX}/order-items`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(orderItem),
    });

    if (!response.ok) {
      throw new Error(`Failed to create order item: ${response.statusText}`);
    }

    return response.json();
  }

  async updateOrderItem(id: string, orderItem: Partial<OrderItem>): Promise<OrderItem> {
    const response = await fetch(`${API_BASE_URL}${API_PREFIX}/order-items/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(orderItem),
    });

    if (!response.ok) {
      throw new Error(`Failed to update order item: ${response.statusText}`);
    }

    return response.json();
  }

  async deleteOrderItem(id: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}${API_PREFIX}/order-items/${id}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      throw new Error(`Failed to delete order item: ${response.statusText}`);
    }
  }
}

export const api = new ApiService();
