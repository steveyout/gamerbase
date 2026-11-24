import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { THEME } from '../constants/theme';
import { useThemeStore } from '../store/useThemeStore';

interface BadgeProps {
  label: string;
  variant?: 'green' | 'cyan' | 'purple' | 'emerald' | 'amber' | 'crimson' | 'muted';
  icon?: string;
  style?: ViewStyle;
}

export const Badge: React.FC<BadgeProps> = ({
  label,
  variant = 'green',
  icon,
  style,
}) => {
  const { colors, isDark } = useThemeStore();

  const getBadgeColors = () => {
    switch (variant) {
      case 'purple':
        return {
          bg: colors.primaryMuted,
          border: 'rgba(0, 167, 111, 0.45)',
          text: isDark ? colors.primaryLight : colors.primaryDark,
        };
      case 'emerald':
        return {
          bg: colors.emeraldMuted,
          border: 'rgba(34, 197, 94, 0.45)',
          text: isDark ? '#77ED8B' : '#118D57',
        };
      case 'amber':
        return {
          bg: colors.amberMuted,
          border: 'rgba(255, 171, 0, 0.45)',
          text: isDark ? '#FFD666' : '#B76E00',
        };
      case 'crimson':
        return {
          bg: colors.crimsonMuted,
          border: 'rgba(255, 86, 48, 0.45)',
          text: isDark ? '#FFAC82' : '#B71D18',
        };
      case 'muted':
        return {
          bg: isDark ? 'rgba(145, 158, 171, 0.14)' : 'rgba(145, 158, 171, 0.16)',
          border: colors.border,
          text: colors.textSecondary,
        };
      case 'green':
      case 'cyan':
      default:
        return {
          bg: colors.primaryMuted,
          border: 'rgba(0, 167, 111, 0.45)',
          text: isDark ? colors.primaryLight : colors.primaryDark,
        };
    }
  };

  const badgeColors = getBadgeColors();

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: badgeColors.bg, borderColor: badgeColors.border },
        style,
      ]}>
      {icon ? <Text style={styles.icon}>{icon}</Text> : null}
      <Text style={[styles.label, { color: badgeColors.text }]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 3.5,
    borderRadius: THEME.borderRadius.full,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  icon: {
    marginRight: 4,
    fontSize: 12,
  },
  label: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
});
