// hooks/useSignalStrength.ts
import { useEffect, useState } from 'react';
import * as Network from 'expo-network';

export const useSignalStrength = (sendToServer: (rssi: number) => void) => {
  const [signalStrength, setSignalStrength] = useState(-100);

  useEffect(() => {
    // Poll WiFi signal strength every 2 seconds
    const interval = setInterval(async () => {
      try {
        // Get network info
        const networkState = await Network.getNetworkStateAsync();
        
        if (networkState.isConnected && networkState.type === Network.NetworkStateType.WIFI) {
          // Note: React Native doesn't expose actual RSSI directly
          // We'll simulate based on connection quality or use native modules
          
          // For now, we'll use a simulated approach
          // In production, you'd need a native module to get actual WiFi RSSI
          
          // Simulated RSSI (you'd replace this with actual reading)
          const simulatedRSSI = Math.floor(Math.random() * 60) - 90; // -90 to -30
          
          setSignalStrength(simulatedRSSI);
          sendToServer(simulatedRSSI);
        }
      } catch (error) {
        console.error('Error getting signal strength:', error);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [sendToServer]);

  return signalStrength;
};