import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { THEME } from '../constants/theme';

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
  const getColors = () => {
    switch (variant) {
      case 'purple':
        return { bg: THEME.colors.purpleMuted, border: THEME.colors.purple, text: THEME.colors.purple };
      case 'emerald':
        return { bg: THEME.colors.emeraldMuted, border: THEME.colors.emerald, text: THEME.colors.emerald };
      case 'amber':
        return { bg: THEME.colors.amberMuted, border: THEME.colors.amber, text: THEME.colors.amber };
      case 'crimson':
        return { bg: THEME.colors.crimsonMuted, border: THEME.colors.crimson, text: THEME.colors.crimson };
      case 'muted':
        return { bg: 'rgba(145, 158, 171, 0.12)', border: THEME.colors.border, text: THEME.colors.textSecondary };
      case 'green':
      case 'cyan':
      default:
        return { bg: THEME.colors.primaryMuted, border: THEME.colors.primary, text: THEME.colors.primaryLight };
    }
  };

  const colors = getColors();

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: colors.bg, borderColor: colors.border },
        style,
      ]}>
      {icon ? <Text style={styles.icon}>{icon}</Text> : null}
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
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
