import React, { useEffect, useRef } from 'react';
import { Animated, StyleProp, StyleSheet, View, ViewProps, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Surface } from 'react-native-paper';
import { THEME } from '../constants/theme';
import { useThemeStore } from '../store/useThemeStore';

interface CardProps extends ViewProps {
  elevated?: boolean;
  highlight?: boolean;
  gradient?: boolean;
  animated?: boolean;
  delay?: number;
  style?: StyleProp<ViewStyle>;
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
  const translateY = useRef(new Animated.Value(animated ? 10 : 0)).current;

  useEffect(() => {
    if (!animated) return;
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 240,
        delay,
        useNativeDriver: true,
      }),
      Animated.spring(translateY, {
        toValue: 0,
        delay,
        speed: 20,
        bounciness: 4,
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
        <Surface
          elevation={elevated ? 3 : 2}
          style={[
            styles.surfaceWrap,
            {
              backgroundColor: colors.backgroundCard,
              borderColor: highlight ? colors.borderHighlight : colors.border,
            },
            highlight && styles.highlight,
            style,
          ]}
          {...props}
        >
          <LinearGradient
            colors={
              highlight
                ? THEME.gradients.greenGlow
                : isDark
                  ? ['#1C252E', '#182029']
                  : ['#FFFFFF', '#F8FAFC']
            }
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.gradientInner}
          >
            <View style={styles.topSpecularLine} pointerEvents="none" />
            {children}
          </LinearGradient>
        </Surface>
      </Animated.View>
    );
  }

  return (
    <Animated.View
      style={{
        opacity: fadeAnim,
        transform: [{ translateY }],
      }}
    >
      <Surface
        elevation={elevated ? 3 : 1}
        style={[
          styles.card,
          {
            backgroundColor: elevated ? colors.backgroundElevated : colors.backgroundCard,
            borderColor: highlight ? colors.borderHighlight : colors.border,
          },
          highlight && styles.highlight,
          style,
        ]}
        {...props}
      >
        <View style={styles.topSpecularLine} pointerEvents="none" />
        {children as any}
      </Surface>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  surfaceWrap: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  gradientInner: {
    padding: THEME.spacing.lg,
    position: 'relative',
  },
  card: {
    borderRadius: 16,
    padding: THEME.spacing.lg,
    borderWidth: 1,
    position: 'relative',
    overflow: 'hidden',
  },
  topSpecularLine: {
    position: 'absolute',
    top: 0,
    left: 20,
    right: 20,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  highlight: {
    borderWidth: 1.5,
  },
});
