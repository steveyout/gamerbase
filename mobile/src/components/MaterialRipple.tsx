import React, { useCallback } from 'react';
import {
  GestureResponderEvent,
  Platform,
  Pressable,
  PressableProps,
  StyleSheet,
  ViewStyle,
  StyleProp,
} from 'react-native';
import * as Haptics from 'expo-haptics';

interface MaterialRippleProps extends Omit<PressableProps, 'style'> {
  rippleColor?: string;
  borderless?: boolean;
  scaleOnPress?: boolean;
  scaleFactor?: number;
  haptic?: boolean;
  style?: StyleProp<ViewStyle> | ((state: { pressed: boolean }) => StyleProp<ViewStyle>);
  children: React.ReactNode | ((state: { pressed: boolean }) => React.ReactNode);
}

export const MaterialRipple: React.FC<MaterialRippleProps> = ({
  children,
  rippleColor = 'rgba(0, 167, 111, 0.22)',
  borderless = false,
  scaleOnPress = true,
  scaleFactor = 0.975,
  haptic = true,
  style,
  disabled,
  onPress,
  ...props
}) => {
  const handlePress = useCallback(
    (e: GestureResponderEvent) => {
      if (!disabled && haptic && Platform.OS !== 'web') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      }
      onPress?.(e);
    },
    [disabled, haptic, onPress]
  );

  return (
    <Pressable
      android_ripple={
        disabled
          ? undefined
          : {
              color: rippleColor,
              borderless,
              foreground: Platform.OS === 'android' && (Platform.Version as number) >= 23,
            }
      }
      style={(state) => [
        styles.base,
        borderless && styles.borderless,
        typeof style === 'function' ? style(state) : style,
        state.pressed && !disabled
          ? {
              opacity: Platform.OS === 'android' ? 0.95 : 0.78,
              ...(scaleOnPress ? { transform: [{ scale: scaleFactor }] } : {}),
            }
          : null,
      ]}
      disabled={disabled}
      onPress={handlePress}
      {...props}>
      {children}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: {
    overflow: 'hidden',
  },
  borderless: {
    overflow: 'visible',
  },
});
