// hooks/useHttpPolling.ts
import { useState, useEffect } from 'react';
import { config, getServerUrl } from '../config';

interface TreasureData {
  proximity: number;
  message?: string;
}

export const useHttpPolling = () => {
  const [proximity, setProximity] = useState<number>(100);
  const [message, setMessage] = useState<string>('');
  const [isConnected, setIsConnected] = useState<boolean>(false);

  useEffect(() => {
    if (config.USE_MOCK_DATA) {
      console.log('📱 Using mock data');
      return;
    }

    console.log('📱 Starting HTTP polling to:', getServerUrl() + '/proximity');

    // Poll the server every 500ms
    const interval = setInterval(async () => {
      try {
        const url = getServerUrl() + '/proximity';
        console.log('🔄 Polling:', url);  // Add this
        
        const response = await fetch(url);
        
        console.log('📡 Response status:', response.status);  // Add this
        
        if (response.ok) {
          const data = await response.json();
          console.log('📦 Data received:', data);  // Add this
          
          setProximity(data.proximity);
          setMessage(data.message || '');
          
          if (!isConnected) {
            console.log('✅ Connected via HTTP polling!');
            setIsConnected(true);
          }
        } else {
          console.log('❌ Response not OK:', response.status);  // Add this
          setIsConnected(false);
        }
      } catch (error) {
        console.error('❌ Polling error:', error);
        setIsConnected(false);
      }
    }, 500);

    return () => clearInterval(interval);
  }, [isConnected]);  // Add isConnected to dependencies

  return {
    proximity,
    message,
    isConnected,
  };
};