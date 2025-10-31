import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

const WS_BASE_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8080';

export interface EntityChangeEvent {
  action: 'CREATED' | 'UPDATED' | 'DELETED';
  entityType: string;
  data: unknown;
}

export type EntityChangeCallback = (event: EntityChangeEvent) => void;

class WebSocketService {
  private client: Client | null = null;
  private subscribers: Map<string, Set<EntityChangeCallback>> = new Map();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 3000;

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.client?.active) {
        resolve();
        return;
      }

      this.client = new Client({
        webSocketFactory: () => new SockJS(`${WS_BASE_URL}/ws`),
        reconnectDelay: this.reconnectDelay,
        heartbeatIncoming: 4000,
        heartbeatOutgoing: 4000,
        debug: (str) => {
          console.log('WebSocket Debug:', str);
        },
        onConnect: () => {
          console.log('WebSocket connected');
          this.reconnectAttempts = 0;
          this.subscribeToTopics();
          resolve();
        },
        onStompError: (frame) => {
          console.error('WebSocket STOMP error:', frame);
          reject(new Error('WebSocket connection failed'));
        },
        onWebSocketError: (event) => {
          console.error('WebSocket error:', event);
          if (this.reconnectAttempts < this.maxReconnectAttempts) {
            this.reconnectAttempts++;
            console.log(`Reconnecting... Attempt ${this.reconnectAttempts}`);
          }
        }
      });

      this.client.activate();
    });
  }

  private subscribeToTopics() {
    if (!this.client) return;

    const topics = ['products', 'customers', 'orders', 'order-items'];
    
    topics.forEach(topic => {
      this.client!.subscribe(`/topic/${topic}`, (message) => {
        try {
          const event: EntityChangeEvent = JSON.parse(message.body);
          this.notifySubscribers(topic, event);
        } catch (error) {
          console.error(`Error parsing ${topic} message:`, error);
        }
      });
    });
  }

  subscribe(topic: string, callback: EntityChangeCallback) {
    if (!this.subscribers.has(topic)) {
      this.subscribers.set(topic, new Set());
    }
    this.subscribers.get(topic)!.add(callback);

    // Return unsubscribe function
    return () => {
      const callbacks = this.subscribers.get(topic);
      if (callbacks) {
        callbacks.delete(callback);
        if (callbacks.size === 0) {
          this.subscribers.delete(topic);
        }
      }
    };
  }

  private notifySubscribers(topic: string, event: EntityChangeEvent) {
    const callbacks = this.subscribers.get(topic);
    if (callbacks) {
      callbacks.forEach(callback => callback(event));
    }
  }

  disconnect() {
    if (this.client) {
      this.client.deactivate();
      this.client = null;
    }
    this.subscribers.clear();
  }

  isConnected(): boolean {
    return this.client?.active || false;
  }
}

export const wsService = new WebSocketService();
