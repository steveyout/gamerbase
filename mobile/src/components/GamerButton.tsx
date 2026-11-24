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
import { Button } from 'react-native-paper';
import { THEME } from '../constants/theme';
import { useThemeStore } from '../store/useThemeStore';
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
  onPress,
  ...props
}) => {
  const { colors, isDark } = useThemeStore();

  if (variant === 'gradient') {
    return (
      <MaterialRipple
        rippleColor="rgba(255, 255, 255, 0.35)"
        disabled={disabled || loading}
        onPress={onPress}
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

  return (
    <Button
      mode={variant === 'outlined' ? 'outlined' : 'contained-tonal'}
      loading={loading}
      disabled={Boolean(disabled) || loading}
      onPress={onPress as any}
      icon={icon ? (() => icon as any) : undefined}
      textColor={isDark ? colors.primaryLight : colors.primaryDark}
      style={[
        styles.paperBtn,
        variant === 'outlined' && { borderColor: colors.primary },
        style,
      ]}
      contentStyle={styles.paperBtnContent}
      labelStyle={[styles.paperBtnLabel, textStyle]}
    >
      {title}
    </Button>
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
    letterSpacing: 0.6,
  },
  paperBtn: {
    borderRadius: THEME.borderRadius.md,
  },
  paperBtnContent: {
    paddingVertical: 4,
  },
  paperBtnLabel: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  disabled: {
    opacity: 0.5,
  },
});
