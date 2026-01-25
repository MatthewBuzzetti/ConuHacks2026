// screens/TreasureHuntScreen.tsx
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Dimensions, Animated, Image, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import * as Speech from 'expo-speech';
import { useFonts, PressStart2P_400Regular } from '@expo-google-fonts/press-start-2p';
import { useProximityEstimate } from '../hooks/useProximityEstimate';
import { config, getServerUrl } from '../config';

const { width, height } = Dimensions.get('window');

export const TreasureHuntScreen = () => {
  const { proximity, resetHunt, pauseHunt } = useProximityEstimate();
  const [treasureFound, setTreasureFound] = useState(false);
  const [goldPulse] = useState(new Animated.Value(1));
  const [totalCoins, setTotalCoins] = useState(0);
  const COINS_PER_TREASURE = 1250;

  // Load pixel font
  let [fontsLoaded] = useFonts({
    PressStart2P_400Regular,
  });

  useEffect(() => {
    if (proximity === 0 && !treasureFound) {
      setTreasureFound(true);
      pauseHunt(); // Pause the auto-decrease
      
      // Add coins to total
      setTotalCoins(prev => prev + COINS_PER_TREASURE);
      
      // Strong success vibration pattern
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      
      // Victory announcement
      Speech.speak("You found the treasure! Adding balance to your account, Captain!", {
        language: 'en-US',
        pitch: 1.2,
        rate: 0.85,
      });

      // Pulsing animation for treasure screen
      Animated.loop(
        Animated.sequence([
          Animated.timing(goldPulse, {
            toValue: 1.1,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(goldPulse, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }
  }, [proximity, treasureFound]);

  // Trigger haptic feedback based on proximity
  useEffect(() => {
    if (treasureFound) return;
    
    if (proximity < 20) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    } else if (proximity < 50) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } else if (proximity < 80) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  }, [proximity, treasureFound]);

  // Reset function for hunting more treasure
  const resetTreasureHunt = () => {
    setTreasureFound(false);
    resetHunt(); // Reset proximity back to 100
    Speech.speak("Starting a new treasure hunt, Captain!", {
      language: 'en-US',
      pitch: 1.0,
      rate: 0.9,
    });
  };

  // Collect coins to banking account
  const collectCoins = async () => {
    try {
      const response = await fetch(getServerUrl() + '/collect-coins/' + totalCoins, {
        method: 'POST'
      });
      
      if (response.ok) {
        Speech.speak(`Transferring ${totalCoins} gold coins to your checking account, Captain!`, {
          language: 'en-US',
          pitch: 1.0,
          rate: 0.9,
        });
        
        // Show success message
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        
        // Reset total coins after collection
        setTotalCoins(0);
        
      } else {
        Speech.speak("Transfer failed, Captain. Try again!", {
          language: 'en-US',
          pitch: 1.0,
          rate: 0.9,
        });
      }
    } catch (error) {
      console.error('Collection error:', error);
      Speech.speak("Connection error, Captain!", {
        language: 'en-US',
        pitch: 1.0,
        rate: 0.9,
      });
    }
  };

  if (!fontsLoaded) {
    return null; // Show nothing while font loads
  }

  // If treasure is found, show gold victory screen
  if (treasureFound) {
    return (
      <LinearGradient
        colors={['#FFD700', '#FFA500', '#FF8C00']}
        style={styles.container}
      >
        {/* Pixelated border effect */}
        <View style={styles.pixelBorder} />
        
        <View style={styles.treasureFoundContainer}>
          <Animated.Image 
            source={require('../assets/treasurefound.png')} 
            style={[styles.treasureImage, { transform: [{ scale: goldPulse }] }]}
          />
          
          <Text style={[styles.treasureFoundTitle, { fontFamily: 'PressStart2P_400Regular' }]}>
            TREASURE{'\n'}FOUND!
          </Text>
          
          <Text style={[styles.treasureFoundSubtitle, { fontFamily: 'PressStart2P_400Regular' }]}>
            Adding coins...
          </Text>
          
          <View style={styles.coinsContainer}>
            <Text style={[styles.coinsText, { fontFamily: 'PressStart2P_400Regular' }]}>
              +{COINS_PER_TREASURE} 🪙
            </Text>
          </View>

          {/* Total Coins Display */}
          <View style={styles.totalCoinsContainer}>
            <Text style={[styles.totalCoinsLabel, { fontFamily: 'PressStart2P_400Regular' }]}>
              TOTAL COINS
            </Text>
            <Text style={[styles.totalCoinsAmount, { fontFamily: 'PressStart2P_400Regular' }]}>
              {totalCoins} 🪙
            </Text>
          </View>

          {/* Collect Button */}
          {totalCoins > 0 && (
            <TouchableOpacity 
              style={styles.collectButton}
              onPress={collectCoins}
            >
              <Text style={[styles.collectButtonText, { fontFamily: 'PressStart2P_400Regular' }]}>
                COLLECT{'\n'}COINS
              </Text>
            </TouchableOpacity>
          )}

          {/* Hunt More Button */}
          <TouchableOpacity 
            style={styles.huntMoreButton}
            onPress={resetTreasureHunt}
          >
            <Text style={[styles.huntMoreText, { fontFamily: 'PressStart2P_400Regular' }]}>
              HUNT MORE{'\n'}TREASURE?
            </Text>
          </TouchableOpacity>
          
          {/* Pixelated sparkles */}
          <View style={styles.sparklesContainer}>
            <Text style={styles.sparkle}>✨</Text>
            <Text style={styles.sparkle}>✨</Text>
            <Text style={styles.sparkle}>✨</Text>
          </View>
        </View>
      </LinearGradient>
    );
  }

  // Normal treasure hunt mode
  const HOT_COLORS: string[] = ['#e74c3c', '#c0392b'];
  const WARM_COLORS: string[] = ['#f39c12', '#e67e22'];
  const COLD_COLORS: string[] = ['#3498db', '#2980b9'];

  const getTheme = (): {
    colors: string[];
    label: string;
    textColor: string;
  } => {
    if (proximity < 20) {
      return {
        colors: HOT_COLORS,
        label: 'BURNING UP!',
        textColor: '#fff',
      };
    } else if (proximity < 50) {
      return {
        colors: WARM_COLORS,
        label: 'GETTING WARM',
        textColor: '#fff',
      };
    } else {
      return {
        colors: COLD_COLORS,
        label: 'FAR AWAY',
        textColor: '#fff',
      };
    }
  };

  const theme = getTheme();

  return (
    <LinearGradient
      colors={theme.colors as any}
      style={styles.container}
    >
      {/* Pixelated border */}
      <View style={styles.pixelBorder} />
      
      {/* Connection Status Indicator */}
      <View style={styles.statusBar}>
        <View style={[
          styles.statusDot,
          { backgroundColor: '#2ecc71' }
        ]} />
        <Text style={[styles.statusText, { fontFamily: 'PressStart2P_400Regular' }]}>
          ONLINE
        </Text>
      </View>

      {/* Total Coins Header */}
      {totalCoins > 0 && (
        <View style={styles.totalCoinsHeader}>
          <Text style={[styles.totalCoinsHeaderText, { fontFamily: 'PressStart2P_400Regular' }]}>
            BANK: {totalCoins} 🪙
          </Text>
        </View>
      )}

      {/* Main Content */}
      <View style={styles.content}>
        {/* Treasure Map Image */}
        <Image 
          source={require('../assets/treasuremap.png')} 
          style={styles.treasureMapImage}
        />

        {/* Distance Display - 8-bit style box */}
        <View style={styles.distanceBox}>
          <Text style={[styles.distance, { color: theme.textColor, fontFamily: 'PressStart2P_400Regular' }]}>
            {Math.round(proximity)}
          </Text>
          <Text style={[styles.unit, { color: theme.textColor, fontFamily: 'PressStart2P_400Regular' }]}>
            METERS
          </Text>
        </View>

        {/* Status Label */}
        <Text style={[styles.label, { color: theme.textColor, fontFamily: 'PressStart2P_400Regular' }]}>
          {theme.label}
        </Text>
      </View>

      {/* Treasure Indicator (shows when very close) */}
      {proximity < 10 && proximity > 0 && (
        <View style={styles.treasureNearby}>
          <Text style={[styles.treasureNearbyText, { fontFamily: 'PressStart2P_400Regular' }]}>
            TREASURE NEARBY!
          </Text>
        </View>
      )}
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: width,
    height: height,
  },
  pixelBorder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderWidth: 8,
    borderColor: 'rgba(0, 0, 0, 0.3)',
    borderStyle: 'solid',
  },
  statusBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 50,
    paddingBottom: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderBottomWidth: 4,
    borderBottomColor: 'rgba(0, 0, 0, 0.5)',
  },
  statusDot: {
    width: 16,
    height: 16,
    marginRight: 8,
  },
  statusText: {
    color: 'white',
    fontSize: 10,
    letterSpacing: 2,
  },
  totalCoinsHeader: {
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    paddingVertical: 10,
    paddingHorizontal: 20,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: 'rgba(255, 255, 255, 0.3)',
  },
  totalCoinsHeaderText: {
    color: '#FFD700',
    fontSize: 12,
    letterSpacing: 2,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  treasureMapImage: {
    width: 230,
    height: 230,
    marginBottom: 40,
    resizeMode: 'contain',
  },
  distanceBox: {
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    paddingVertical: 30,
    paddingHorizontal: 40,
    borderWidth: 4,
    borderColor: 'rgba(255, 255, 255, 0.8)',
    alignItems: 'center',
  },
  distance: {
    fontSize: 64,
    letterSpacing: 4,
  },
  unit: {
    fontSize: 14,
    marginTop: 10,
    letterSpacing: 3,
  },
  label: {
    fontSize: 16,
    marginTop: 40,
    letterSpacing: 2,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  treasureNearby: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#000',
    padding: 20,
    borderTopWidth: 4,
    borderTopColor: '#f39c12',
  },
  treasureNearbyText: {
    color: '#f39c12',
    fontSize: 14,
    textAlign: 'center',
    letterSpacing: 2,
  },
  treasureImage: {
    width: 350,
    height: 350,
    marginBottom: 0,
    resizeMode: 'contain',
  },
  // Treasure Found Styles
  treasureFoundContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  treasureFoundTitle: {
    fontSize: 28,
    color: '#fff',
    textAlign: 'center',
    marginBottom: 30,
    letterSpacing: 3,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 4, height: 4 },
    textShadowRadius: 0,
    lineHeight: 40,
  },
  treasureFoundSubtitle: {
    fontSize: 12,
    color: '#fff',
    textAlign: 'center',
    marginBottom: 40,
    letterSpacing: 2,
  },
  coinsContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    paddingVertical: 25,
    paddingHorizontal: 40,
    borderWidth: 4,
    borderColor: '#fff',
  },
  coinsText: {
    fontSize: 24,
    color: '#fff',
    letterSpacing: 2,
  },
  totalCoinsContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.6)',
    marginTop: 20,
    alignItems: 'center',
  },
  totalCoinsLabel: {
    fontSize: 10,
    color: '#fff',
    letterSpacing: 2,
    marginBottom: 8,
    opacity: 0.8,
  },
  totalCoinsAmount: {
    fontSize: 20,
    color: '#fff',
    letterSpacing: 2,
  },
  collectButton: {
    backgroundColor: '#2ecc71',
    paddingVertical: 20,
    paddingHorizontal: 30,
    borderWidth: 4,
    borderColor: '#27ae60',
    marginTop: 15,
  },
  collectButtonText: {
    fontSize: 14,
    color: '#fff',
    textAlign: 'center',
    letterSpacing: 2,
    lineHeight: 22,
  },
  huntMoreButton: {
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingVertical: 20,
    paddingHorizontal: 30,
    borderWidth: 4,
    borderColor: '#fff',
    marginTop: 15,
  },
  huntMoreText: {
    fontSize: 14,
    color: '#fff',
    textAlign: 'center',
    letterSpacing: 2,
    lineHeight: 22,
  },
  sparklesContainer: {
    flexDirection: 'row',
    marginTop: 30,
    gap: 20,
  },
  sparkle: {
    fontSize: 30,
  },
});