// hooks/useWebSocket.ts
import { useState, useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { config, getServerUrl } from '../config';

console.log('Config loaded:', config);

interface TreasureData {
  proximity: number; // 0-100 (0 = at treasure, 100 = far away)
  message?: string;  // Optional voice message from laptop
}

export const useWebSocket = () => {
  const [proximity, setProximity] = useState<number>(100);
  const [message, setMessage] = useState<string>('');
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    // If using mock data for testing, simulate proximity changes
    if (config.USE_MOCK_DATA) {
      console.log('📱 Using mock data - backend not connected');
      simulateMockData();
      return;
    }

    // Connect to laptop's Flask server
    console.log('📱 Connecting to:', getServerUrl());
    const socket = io(getServerUrl(), {
    transports: ['polling', 'websocket'],  // Try polling first
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionAttempts: 10,
    timeout: 60000,  // 60 second timeout
    upgrade: true,  // Allow upgrading to websocket
    });

    socketRef.current = socket;

    // Connection successful
    socket.on('connect', () => {
      console.log('✅ Connected to laptop server!');
      setIsConnected(true);
    });

    // Connection failed
    socket.on('connect_error', (error) => {
      console.error('❌ Connection error:', error.message);
      setIsConnected(false);
    });

    // Disconnected
    socket.on('disconnect', () => {
      console.log('⚠️ Disconnected from server');
      setIsConnected(false);
    });

    // Listen for treasure proximity updates from laptop
    socket.on('treasure', (data: TreasureData) => {
      console.log('📍 Proximity update:', data.proximity);
      setProximity(data.proximity);
      if (data.message) {
        setMessage(data.message);
      }
    });

    // Cleanup on unmount
    return () => {
      socket.disconnect();
    };
  }, []);

  // Mock data simulator for testing WITHOUT backend
 const simulateMockData = () => {
  let mockProximity = 30;  // Start closer
  const interval = setInterval(() => {
    mockProximity -= 10;
    if (mockProximity < 0) mockProximity = 100;
      
      setProximity(mockProximity);
      
      if (mockProximity < 20) {
        setMessage("You're burning up, Captain!");
      } else if (mockProximity < 50) {
        setMessage("Getting warmer...");
      }
    }, 2000);

    return () => clearInterval(interval);
  };

  // Send message to laptop (if needed later)
  const sendToLaptop = (event: string, data: any) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit(event, data);
    }
  };

  return {
    proximity,
    message,
    isConnected,
    sendToLaptop,
  };
};