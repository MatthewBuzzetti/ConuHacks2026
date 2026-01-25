// hooks/useProximityEstimate.ts
import { useState, useEffect } from 'react';
import { config, getServerUrl } from '../config';

export const useProximityEstimate = () => {
  const [baseProximity, setBaseProximity] = useState(100);
  const [displayProximity, setDisplayProximity] = useState(100);
  const [isHunting, setIsHunting] = useState(true); // Add this

  // Gradually decrease base proximity over time (simulates walking toward treasure)
  useEffect(() => {
    if (!isHunting) return; // Don't decrease if not hunting

    const decreaseInterval = setInterval(() => {
      setBaseProximity(prev => {
        // Decrease by 5-15 randomly every 2 seconds
        const decrease = Math.floor(Math.random() * 10) + 5;
        const newValue = Math.max(0, prev - decrease);
        return newValue;
      });
    }, 2000); // Every 2 seconds, get closer

    return () => clearInterval(decreaseInterval);
  }, [isHunting]);

  // Add small random fluctuations around the base proximity
  useEffect(() => {
    // Add random variation of ±5 around base proximity
    const fluctuateInterval = setInterval(() => {
      const variation = Math.floor(Math.random() * 11) - 5; // -5 to +5
      const fluctuated = baseProximity + variation;
      
      // Keep within 0-100 range
      const bounded = Math.max(0, Math.min(100, fluctuated));
      
      setDisplayProximity(bounded);
    }, 500); // Update display every 0.5 seconds

    return () => clearInterval(fluctuateInterval);
  }, [baseProximity]);

  // Also update server with current proximity
  useEffect(() => {
    const updateServer = async () => {
      if (config.USE_MOCK_DATA) return;
      
      try {
        await fetch(getServerUrl() + '/update-proximity/' + Math.round(displayProximity), {
          method: 'POST'
        });
      } catch (error) {
        // Ignore errors
      }
    };
    
    updateServer();
  }, [displayProximity]);

  // Reset function
  const resetHunt = () => {
    setBaseProximity(100);
    setDisplayProximity(100);
    setIsHunting(true);
  };

  // Pause when treasure is found
  const pauseHunt = () => {
    setIsHunting(false);
  };

  return { proximity: displayProximity, resetHunt, pauseHunt };
};