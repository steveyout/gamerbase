// Material UI Native Shimmer / Pulse Skeleton Components for Lazy Loading
// Strictly uses Animated.View for opacity pulse (Fabric-safe, zero transform invariant issues)

import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, ViewStyle, DimensionValue } from 'react-native';
import { useThemeStore } from '../store/useThemeStore';

interface SkeletonProps {
  width?: DimensionValue;
  height?: DimensionValue;
  borderRadius?: number;
  style?: ViewStyle;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  width = '100%',
  height = 16,
  borderRadius = 8,
  style,
}) => {
  const { isDark } = useThemeStore();
  const opacityAnim = useRef(new Animated.Value(0.35)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacityAnim, {
          toValue: 0.85,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 0.35,
          duration: 750,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [opacityAnim]);

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius,
          backgroundColor: isDark ? 'rgba(91, 228, 155, 0.14)' : 'rgba(0, 167, 111, 0.14)',
          opacity: opacityAnim,
        },
        style,
      ]}
    />
  );
};

export const GameCardSkeleton: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { colors } = useThemeStore();
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.backgroundCard,
          borderColor: colors.border,
        },
      ]}
    >
      <Skeleton width="100%" height={compact ? 140 : 185} borderRadius={0} />
      <View style={styles.body}>
        <View style={styles.rowBetween}>
          <Skeleton width="65%" height={18} borderRadius={6} />
          <Skeleton width={46} height={22} borderRadius={6} />
        </View>
        <Skeleton width="42%" height={12} borderRadius={5} style={{ marginTop: 8 }} />
        <View style={[styles.rowBetween, { marginTop: 12 }]}>
          <Skeleton width="30%" height={22} borderRadius={6} />
          <Skeleton width="30%" height={22} borderRadius={6} />
          <Skeleton width="30%" height={22} borderRadius={6} />
        </View>
      </View>
    </View>
  );
};

export const PlaymateRingSkeleton: React.FC = () => {
  return (
    <View style={{ alignItems: 'center', width: 68, marginRight: 10 }}>
      <Skeleton width={58} height={58} borderRadius={29} />
      <Skeleton width={50} height={10} borderRadius={4} style={{ marginTop: 6 }} />
      <Skeleton width={36} height={8} borderRadius={4} style={{ marginTop: 4 }} />
    </View>
  );
};

export const SquadCardSkeleton: React.FC = () => {
  const { colors } = useThemeStore();
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.backgroundCard,
          borderColor: colors.border,
          padding: 16,
        },
      ]}
    >
      <View style={styles.rowBetween}>
        <View style={{ gap: 6, flex: 1 }}>
          <Skeleton width="40%" height={12} borderRadius={4} />
          <Skeleton width="78%" height={17} borderRadius={5} />
        </View>
        <Skeleton width={76} height={26} borderRadius={13} />
      </View>

      <View style={[styles.rowBetween, { marginTop: 16 }]}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Skeleton width={38} height={38} borderRadius={12} />
          <Skeleton width={38} height={38} borderRadius={12} />
          <Skeleton width={38} height={38} borderRadius={12} />
          <Skeleton width={38} height={38} borderRadius={12} />
        </View>
        <Skeleton width={88} height={32} borderRadius={16} />
      </View>

      <View
        style={[
          styles.rowBetween,
          {
            marginTop: 14,
            paddingTop: 12,
            borderTopWidth: 1,
            borderTopColor: colors.border,
          },
        ]}
      >
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <Skeleton width={44} height={20} borderRadius={6} />
          <Skeleton width={76} height={20} borderRadius={6} />
          <Skeleton width={58} height={20} borderRadius={6} />
        </View>
        <Skeleton width={85} height={14} borderRadius={4} />
      </View>
    </View>
  );
};

export const SquadRoomDetailSkeleton: React.FC = () => {
  const { colors } = useThemeStore();
  return (
    <View style={{ flex: 1, backgroundColor: colors.background, padding: 16 }}>
      {/* Header Skeleton */}
      <View
        style={[
          styles.card,
          {
            backgroundColor: colors.backgroundCard,
            borderColor: colors.border,
            padding: 16,
          },
        ]}
      >
        <View style={styles.rowBetween}>
          <View style={{ gap: 8, flex: 1 }}>
            <Skeleton width="45%" height={12} borderRadius={4} />
            <Skeleton width="80%" height={20} borderRadius={6} />
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
              <Skeleton width={68} height={22} borderRadius={11} />
              <Skeleton width={52} height={22} borderRadius={11} />
              <Skeleton width={58} height={22} borderRadius={11} />
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Skeleton width={38} height={38} borderRadius={19} />
            <Skeleton width={38} height={38} borderRadius={19} />
          </View>
        </View>
      </View>

      {/* Slots Horizontal Drawer Skeleton */}
      <View style={{ flexDirection: 'row', gap: 12, marginBottom: 16 }}>
        <View
          style={{
            flex: 1,
            backgroundColor: colors.backgroundCard,
            borderColor: colors.border,
            borderWidth: 1,
            borderRadius: 16,
            padding: 14,
            gap: 10,
          }}
        >
          <Skeleton width="55%" height={18} borderRadius={6} />
          <Skeleton width="85%" height={15} borderRadius={5} />
          <Skeleton width="70%" height={12} borderRadius={4} />
        </View>
        <View
          style={{
            flex: 1,
            backgroundColor: colors.backgroundCard,
            borderColor: colors.border,
            borderWidth: 1,
            borderRadius: 16,
            padding: 14,
            gap: 10,
          }}
        >
          <Skeleton width="50%" height={18} borderRadius={6} />
          <Skeleton width="90%" height={32} borderRadius={10} />
        </View>
      </View>

      {/* Chat Messages Skeleton */}
      <View style={{ gap: 14, flex: 1 }}>
        <View style={{ alignSelf: 'center', width: '75%' }}>
          <Skeleton width="100%" height={28} borderRadius={14} />
        </View>
        <View style={{ alignSelf: 'flex-start', width: '72%', gap: 6 }}>
          <Skeleton width={110} height={12} borderRadius={4} />
          <Skeleton width="100%" height={56} borderRadius={16} />
        </View>
        <View style={{ alignSelf: 'flex-end', width: '66%' }}>
          <Skeleton width="100%" height={48} borderRadius={16} />
        </View>
        <View style={{ alignSelf: 'flex-start', width: '60%', gap: 6 }}>
          <Skeleton width={95} height={12} borderRadius={4} />
          <Skeleton width="100%" height={46} borderRadius={16} />
        </View>
      </View>
    </View>
  );
};

export const PostCardSkeleton: React.FC = () => {
  const { colors } = useThemeStore();
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.backgroundCard,
          borderColor: colors.border,
          padding: 16,
        },
      ]}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Skeleton width={38} height={38} borderRadius={19} />
        <View style={{ gap: 5, flex: 1 }}>
          <Skeleton width="45%" height={13} borderRadius={4} />
          <Skeleton width="30%" height={10} borderRadius={4} />
        </View>
        <Skeleton width={70} height={20} borderRadius={10} />
      </View>
      <Skeleton width="92%" height={17} borderRadius={5} style={{ marginTop: 12 }} />
      <Skeleton width="100%" height={12} borderRadius={4} style={{ marginTop: 8 }} />
      <Skeleton width="76%" height={12} borderRadius={4} style={{ marginTop: 6 }} />
      <View style={[styles.rowBetween, { marginTop: 14 }]}>
        <Skeleton width={85} height={28} borderRadius={14} />
        <Skeleton width={85} height={28} borderRadius={14} />
        <Skeleton width={95} height={28} borderRadius={14} />
      </View>
    </View>
  );
};

export const BenchmarkCardSkeleton: React.FC = () => {
  const { colors } = useThemeStore();
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.backgroundCard,
          borderColor: colors.border,
          padding: 16,
        },
      ]}
    >
      <View style={styles.rowBetween}>
        <View style={{ gap: 6, flex: 1 }}>
          <Skeleton width="60%" height={16} borderRadius={5} />
          <Skeleton width="45%" height={12} borderRadius={4} />
        </View>
        <Skeleton width={74} height={44} borderRadius={12} />
      </View>
      <View style={[styles.rowBetween, { marginTop: 14 }]}>
        <Skeleton width="31%" height={48} borderRadius={10} />
        <Skeleton width="31%" height={48} borderRadius={10} />
        <Skeleton width="31%" height={48} borderRadius={10} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 14,
  },
  body: {
    padding: 14,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
