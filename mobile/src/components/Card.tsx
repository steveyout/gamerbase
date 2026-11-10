import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View, ViewProps } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { THEME } from '../constants/theme';
import { useThemeStore } from '../store/useThemeStore';

interface CardProps extends ViewProps {
  elevated?: boolean;
  highlight?: boolean;
  gradient?: boolean;
  animated?: boolean;
  delay?: number;
}

export const Card: React.FC<CardProps> = ({
  children,
  style,
  elevated = false,
  highlight = false,
  gradient = false,
  animated = true,
  delay = 0,
  ...props
}) => {
  const { colors, isDark } = useThemeStore();
  const fadeAnim = useRef(new Animated.Value(animated ? 0 : 1)).current;
  const translateY = useRef(new Animated.Value(animated ? 12 : 0)).current;

  useEffect(() => {
    if (!animated) return;
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 280,
        delay,
        useNativeDriver: true,
      }),
      Animated.spring(translateY, {
        toValue: 0,
        delay,
        speed: 20,
        bounciness: 5,
        useNativeDriver: true,
      }),
    ]).start();
  }, [animated, delay, fadeAnim, translateY]);

  if (gradient) {
    return (
      <Animated.View
        style={{
          opacity: fadeAnim,
          transform: [{ translateY }],
        }}
      >
        <LinearGradient
          colors={
            highlight
              ? THEME.gradients.greenGlow
              : isDark
                ? ['#16211E', '#121B18']
                : ['#FFFFFF', '#F3FAF7']
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.card,
            {
              backgroundColor: colors.backgroundCard,
              borderColor: highlight ? colors.borderHighlight : colors.border,
            },
            elevated && styles.elevated,
            highlight && styles.highlight,
            style,
          ]}
          {...props}
        >
          <View style={styles.topSpecularLine} pointerEvents="none" />
          {children}
        </LinearGradient>
      </Animated.View>
    );
  }

  return (
    <Animated.View
      style={[
        styles.card,
        {
          backgroundColor: elevated ? colors.backgroundElevated : colors.backgroundCard,
          borderColor: highlight ? colors.borderHighlight : colors.border,
        },
        elevated && styles.elevated,
        highlight && styles.highlight,
        {
          opacity: fadeAnim,
          transform: [{ translateY }],
        },
        style,
      ]}
      {...props}
    >
      <View style={styles.topSpecularLine} pointerEvents="none" />
      {children}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    padding: THEME.spacing.lg,
    borderWidth: 1,
    position: 'relative',
    overflow: 'hidden',
    ...THEME.shadows.card,
  },
  topSpecularLine: {
    position: 'absolute',
    top: 0,
    left: 16,
    right: 16,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  elevated: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  highlight: {
    borderWidth: 1.5,
    ...THEME.shadows.greenGlow,
  },
});
