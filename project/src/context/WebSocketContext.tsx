import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { wsService, EntityChangeCallback } from '../lib/websocket';

interface WebSocketContextType {
  isConnected: boolean;
  subscribe: (topic: string, callback: EntityChangeCallback) => () => void;
}

const WebSocketContext = createContext<WebSocketContextType | null>(null);

export function WebSocketProvider({ children }: { children: ReactNode }) {
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    let mounted = true;

    const connectWebSocket = async () => {
      try {
        await wsService.connect();
        if (mounted) {
          setIsConnected(true);
          console.log('WebSocket connected successfully');
        }
      } catch (error) {
        console.warn('WebSocket connection failed (app will work without real-time updates):', error);
        // Retry connection after delay
        if (mounted) {
          setTimeout(connectWebSocket, 5000);
        }
      }
    };

    // Delay WebSocket connection slightly to let the app render first
    setTimeout(() => {
      if (mounted) {
        connectWebSocket();
      }
    }, 1000);

    return () => {
      mounted = false;
      wsService.disconnect();
      setIsConnected(false);
    };
  }, []);

  const subscribe = (topic: string, callback: EntityChangeCallback) => {
    return wsService.subscribe(topic, callback);
  };

  return (
    <WebSocketContext.Provider value={{ isConnected, subscribe }}>
      {children}
    </WebSocketContext.Provider>
  );
}

export function useWebSocket() {
  const context = useContext(WebSocketContext);
  if (!context) {
    throw new Error('useWebSocket must be used within WebSocketProvider');
  }
  return context;
}
