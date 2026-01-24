// screens/TreasureHuntScreen.tsx
import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import * as Speech from 'expo-speech';
import { useWebSocket } from '../hooks/useWebSocket';

const { width, height } = Dimensions.get('window');

export const TreasureHuntScreen = () => {
  const { proximity, message, isConnected } = useWebSocket();

  // Trigger haptic feedback based on proximity
  useEffect(() => {
    if (proximity < 20) {
      // Very close - strong vibration
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    } else if (proximity < 50) {
      // Medium distance - medium vibration
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } else if (proximity < 80) {
      // Far - light vibration
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  }, [proximity]);

  // Speak messages when they change
  useEffect(() => {
    if (message) {
      Speech.speak(message, {
        language: 'en-US',
        pitch: 1.0,
        rate: 0.9,
      });
    }
  }, [message]);

  // Determine theme based on proximity (hot/warm/cold)
  const getTheme = (): {
    colors: string[];
    emoji: string;
    label: string;
    textColor: string;
  } => {
    if (proximity < 20) {
      return {
        colors: ['#e74c3c', '#c0392b'] as string[], // Red (HOT)
        emoji: '🔥',
        label: 'BURNING UP!',
        textColor: '#fff',
      };
    } else if (proximity < 50) {
      return {
        colors: ['#f39c12', '#e67e22'] as string[], // Orange (WARM)
        emoji: '🌡️',
        label: 'Getting Warmer...',
        textColor: '#fff',
      };
    } else {
      return {
        colors: ['#3498db', '#2980b9'] as string[], // Blue (COLD)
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
      {proximity < 10 && (
        <View style={styles.treasureFound}>
          <Text style={styles.treasureText}>🎉 TREASURE NEARBY! 🎉</Text>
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
  treasureFound: {
    position: 'absolute',
    bottom: 50,
    left: 0,
    right: 0,
    backgroundColor: '#f39c12',
    padding: 20,
  },
  treasureText: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});