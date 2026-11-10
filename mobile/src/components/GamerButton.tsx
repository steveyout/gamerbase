import React from 'react';
import {
  StyleSheet,
  Text,
  ViewStyle,
  TextStyle,
  ActivityIndicator,
  PressableProps,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { THEME } from '../constants/theme';
import { MaterialRipple } from './MaterialRipple';

interface GamerButtonProps extends Omit<PressableProps, 'style'> {
  title: string;
  variant?: 'gradient' | 'outlined' | 'tonal';
  icon?: React.ReactNode;
  loading?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export const GamerButton: React.FC<GamerButtonProps> = ({
  title,
  variant = 'gradient',
  icon,
  loading = false,
  style,
  textStyle,
  disabled,
  ...props
}) => {
  if (variant === 'gradient') {
    return (
      <MaterialRipple
        rippleColor="rgba(255, 255, 255, 0.35)"
        disabled={disabled || loading}
        style={[styles.touchable, disabled && styles.disabled, style]}
        {...props}>
        <LinearGradient
          colors={THEME.gradients.primary}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradientContainer}>
          {loading ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <>
              {icon}
              <Text style={[styles.gradientText, textStyle]}>{title}</Text>
            </>
          )}
        </LinearGradient>
      </MaterialRipple>
    );
  }

  if (variant === 'outlined') {
    return (
      <MaterialRipple
        rippleColor="rgba(0, 167, 111, 0.25)"
        disabled={disabled || loading}
        style={[styles.touchable, styles.outlinedContainer, disabled && styles.disabled, style]}
        {...props}>
        {loading ? (
          <ActivityIndicator size="small" color={THEME.colors.primary} />
        ) : (
          <>
            {icon}
            <Text style={[styles.outlinedText, textStyle]}>{title}</Text>
          </>
        )}
      </MaterialRipple>
    );
  }

  // Tonal (soft background)
  return (
    <MaterialRipple
      rippleColor="rgba(0, 167, 111, 0.25)"
      disabled={disabled || loading}
      style={[styles.touchable, styles.tonalContainer, disabled && styles.disabled, style]}
      {...props}>
      {loading ? (
        <ActivityIndicator size="small" color={THEME.colors.primary} />
      ) : (
        <>
          {icon}
          <Text style={[styles.tonalText, textStyle]}>{title}</Text>
        </>
      )}
    </MaterialRipple>
  );
};

const styles = StyleSheet.create({
  touchable: {
    borderRadius: THEME.borderRadius.md,
    overflow: 'hidden',
  },
  gradientContainer: {
    paddingVertical: 14,
    paddingHorizontal: THEME.spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  gradientText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  outlinedContainer: {
    paddingVertical: 13,
    paddingHorizontal: THEME.spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderColor: THEME.colors.primary,
    backgroundColor: 'transparent',
  },
  outlinedText: {
    color: THEME.colors.primaryLight,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  tonalContainer: {
    paddingVertical: 13,
    paddingHorizontal: THEME.spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: THEME.colors.primaryMuted,
  },
  tonalText: {
    color: THEME.colors.primaryLight,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  disabled: {
    opacity: 0.5,
  },
});
