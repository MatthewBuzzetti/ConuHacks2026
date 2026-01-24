// screens/TreasureHuntScreen.tsx
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Dimensions, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import * as Speech from 'expo-speech';
import { useWebSocket } from '../hooks/useWebSocket';
import { Image } from 'react-native';


const { width, height } = Dimensions.get('window');

export const TreasureHuntScreen = () => {
  const { proximity, message, isConnected } = useWebSocket();
  const [treasureFound, setTreasureFound] = useState(false);
  const [goldPulse] = useState(new Animated.Value(1));

  // Check if treasure is found (proximity reaches 0)
  useEffect(() => {
    if (proximity === 0 && !treasureFound) {
      setTreasureFound(true);
      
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
    if (treasureFound) return; // Don't vibrate if treasure already found
    
    if (proximity < 20) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    } else if (proximity < 50) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } else if (proximity < 80) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  }, [proximity, treasureFound]);

  // Speak messages when they change
  useEffect(() => {
    if (message && !treasureFound) {
      Speech.speak(message, {
        language: 'en-US',
        pitch: 1.0,
        rate: 0.9,
      });
    }
  }, [message, treasureFound]);

  // If treasure is found, show gold victory screen
  if (treasureFound) {
    return (
      <LinearGradient
        colors={['#FFD700', '#FFA500', '#FF8C00']}
        style={styles.container}
      >
        <Animated.View style={[styles.treasureFoundContainer, { transform: [{ scale: goldPulse }] }]}>
          <Image source={require('../assets/treasure_found.png')} style={styles.treasureFoundContainer}/>
          <Text style={styles.treasureFoundTitle}>TREASURE FOUND!</Text>
          <Text style={styles.treasureFoundSubtitle}>
            Adding balance to your account...
          </Text>
          <View style={styles.coinsContainer}>
            <Text style={styles.coinsText}>+$1,250</Text>
          </View>
        </Animated.View>
      </LinearGradient>
    );
  }

  // Normal treasure hunt mode
  const HOT_COLORS: string[] = ['#e74c3c', '#c0392b'];
  const WARM_COLORS: string[] = ['#f39c12', '#e67e22'];
  const COLD_COLORS: string[] = ['#3498db', '#2980b9'];

  const getTheme = () => {
    if (proximity < 20) {
      return {
        colors: HOT_COLORS,
        emoji: '🔥',
        label: 'BURNING UP!',
        textColor: '#fff',
      };
    } else if (proximity < 50) {
      return {
        colors: WARM_COLORS,
        emoji: '🌡️',
        label: 'Getting Warmer...',
        textColor: '#fff',
      };
    } else {
      return {
        colors: COLD_COLORS,
        emoji: '❄️',
        label: 'Far Away',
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
      {/* Connection Status Indicator */}
      <View style={styles.statusBar}>
        <View style={[
          styles.statusDot,
          { backgroundColor: isConnected ? '#2ecc71' : '#e74c3c' }
        ]} />
        <Text style={styles.statusText}>
          {isConnected ? 'Connected' : 'Searching...'}
        </Text>
      </View>

      {/* Main Content */}
      <View style={styles.content}>
        {/* Emoji Indicator */}
        <Text style={styles.emoji}>{theme.emoji}</Text>

        {/* Distance Display */}
        <Text style={[styles.distance, { color: theme.textColor }]}>
          {Math.round(proximity)}
        </Text>
        <Text style={[styles.unit, { color: theme.textColor }]}>
          meters
        </Text>

        {/* Status Label */}
        <Text style={[styles.label, { color: theme.textColor }]}>
          {theme.label}
        </Text>

        {/* Message from Laptop */}
        {message && (
          <View style={styles.messageBox}>
            <Text style={styles.messageText}>🗣️ "{message}"</Text>
          </View>
        )}
      </View>

      {/* Treasure Indicator (shows when very close) */}
      {proximity < 10 && proximity > 0 && (
        <View style={styles.treasureNearby}>
          <Text style={styles.treasureNearbyText}>🎉 TREASURE NEARBY! 🎉</Text>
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
  statusBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 50,
    paddingBottom: 20,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  statusText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emoji: {
    fontSize: 120,
    marginBottom: 30,
  },
  distance: {
    fontSize: 96,
    fontWeight: 'bold',
  },
  unit: {
    fontSize: 24,
    marginTop: 10,
    opacity: 0.8,
  },
  label: {
    fontSize: 28,
    fontWeight: '600',
    marginTop: 20,
  },
  messageBox: {
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    padding: 20,
    borderRadius: 15,
    marginTop: 40,
    marginHorizontal: 30,
  },
  messageText: {
    color: 'white',
    fontSize: 18,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  treasureNearby: {
    position: 'absolute',
    bottom: 50,
    left: 0,
    right: 0,
    backgroundColor: '#f39c12',
    padding: 20,
  },
  treasureNearbyText: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  treasureImage: {
  width: 200,
  height: 200,
  marginBottom: 30,
  },
  // Treasure Found Styles
  treasureFoundContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  treasureFoundEmoji: {
    fontSize: 150,
    marginBottom: 30,
  },
  treasureFoundTitle: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 20,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 5,
  },
  treasureFoundSubtitle: {
    fontSize: 24,
    color: '#fff',
    textAlign: 'center',
    marginBottom: 40,
    opacity: 0.9,
  },
  coinsContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingVertical: 30,
    paddingHorizontal: 50,
    borderRadius: 20,
    borderWidth: 3,
    borderColor: '#fff',
  },
  coinsText: {
    fontSize: 56,
    fontWeight: 'bold',
    color: '#fff',
  },
});