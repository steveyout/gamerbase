import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  Text as RNText,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { usePathname, useRouter } from 'expo-router';
import {
  Avatar,
  Badge,
  Button,
  Divider,
  Drawer,
  Portal,
  Surface,
  Switch,
  Text,
} from 'react-native-paper';
import { useAuthStore } from '../store/useAuthStore';
import { useCommunityStore } from '../store/useCommunityStore';
import { useThemeStore } from '../store/useThemeStore';
import { useWatchlistStore } from '../store/useWatchlistStore';

const SCREEN_WIDTH = Dimensions.get('window').width;
const DRAWER_WIDTH = Math.min(312, Math.round(SCREEN_WIDTH * 0.82));

interface GamerBaseDrawerProps {
  visible: boolean;
  onDismiss: () => void;
}

export const GamerBaseDrawer: React.FC<GamerBaseDrawerProps> = ({
  visible,
  onDismiss,
}) => {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const pathname = usePathname();
  const { colors, isDark, toggleTheme } = useThemeStore();
  const { user, guestGamertag, isAuthenticated, openAuthModal, logout } = useAuthStore();
  const setActiveSegment = useCommunityStore((s) => s.setActiveSegment);
  const watchlistCount = useWatchlistStore((s) => s.items.length);

  const [mounted, setMounted] = useState(visible);
  const translateX = useRef(new Animated.Value(-DRAWER_WIDTH)).current;

  useEffect(() => {
    if (visible) {
      setMounted(true);
      Animated.spring(translateX, {
        toValue: 0,
        useNativeDriver: true,
        tension: 68,
        friction: 11,
      }).start();
    } else if (mounted) {
      Animated.timing(translateX, {
        toValue: -DRAWER_WIDTH,
        duration: 210,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) setMounted(false);
      });
    }
  }, [visible, mounted, translateX]);

  const closeAnimated = () => {
    Animated.timing(translateX, {
      toValue: -DRAWER_WIDTH,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      setMounted(false);
      onDismiss();
    });
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_evt, gesture) =>
          Math.abs(gesture.dx) > 10 && Math.abs(gesture.dx) > Math.abs(gesture.dy),
        onPanResponderMove: (_evt, gesture) => {
          const nextX = Math.min(0, Math.max(-DRAWER_WIDTH, gesture.dx));
          translateX.setValue(nextX);
        },
        onPanResponderRelease: (_evt, gesture) => {
          if (gesture.dx < -DRAWER_WIDTH * 0.28 || gesture.vx < -0.45) {
            closeAnimated();
          } else {
            Animated.spring(translateX, {
              toValue: 0,
              useNativeDriver: true,
              tension: 75,
              friction: 11,
            }).start();
          }
        },
      }),
    [translateX]
  );

  if (!mounted) return null;

  const backdropOpacity = translateX.interpolate({
    inputRange: [-DRAWER_WIDTH, 0],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  const displayName = user?.username || guestGamertag || 'Gamer';
  const initial = displayName.charAt(0).toUpperCase();

  const navigateTo = (route: string, action?: () => void) => {
    closeAnimated();
    if (action) action();
    router.push(route as any);
  };

  const isRouteActive = (key: string) => {
    if (key === 'index') {
      return pathname === '/' || pathname === '/(tabs)' || pathname.includes('can-i-run-it');
    }
    return pathname.includes(key);
  };

  return (
    <Portal>
      <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
        {/* Scrim Backdrop */}
        <Animated.View
          style={[
            styles.backdrop,
            {
              opacity: backdropOpacity,
              backgroundColor: isDark ? 'rgba(10, 14, 18, 0.72)' : 'rgba(28, 37, 46, 0.45)',
            },
          ]}
        >
          <Pressable style={StyleSheet.absoluteFill} onPress={closeAnimated} />
        </Animated.View>

        {/* Swipeable Material Design 3 Drawer Sheet */}
        <Animated.View
          {...panResponder.panHandlers}
          style={[
            styles.drawerContainer,
            {
              width: DRAWER_WIDTH,
              transform: [{ translateX }],
            },
          ]}
        >
          <Surface
            elevation={4}
            style={[
              styles.drawerSurface,
              {
                backgroundColor: colors.backgroundCard,
                borderRightColor: colors.border,
                paddingTop: Math.max(insets.top, 16),
                paddingBottom: Math.max(insets.bottom, 16),
              },
            ]}
          >
            {/* Brand + User Profile Header */}
            <View style={styles.headerBlock}>
              <View style={styles.brandRow}>
                <Text variant="titleLarge" style={{ fontWeight: '900', color: colors.text }}>
                  Gamer<Text style={{ color: colors.primary, fontWeight: '900' }}>Base</Text>
                </Text>
                <View style={[styles.brandBadge, { backgroundColor: colors.primaryMuted }]}>
                  <Text style={{ color: isDark ? colors.primaryLight : colors.primary, fontSize: 10, fontWeight: '800' }}>
                    PC DB
                  </Text>
                </View>
              </View>

              <Surface
                elevation={1}
                style={[
                  styles.profileTile,
                  { backgroundColor: colors.backgroundElevated, borderColor: colors.border },
                ]}
              >
                {user?.avatarUrl && user.avatarUrl.startsWith('http') ? (
                  <Avatar.Image size={40} source={{ uri: user.avatarUrl }} />
                ) : (
                  <Avatar.Text
                    size={40}
                    label={initial}
                    style={{ backgroundColor: colors.primary }}
                    labelStyle={{ color: '#FFFFFF', fontWeight: '800' }}
                  />
                )}
                <View style={{ flex: 1 }}>
                  <RNText
                    numberOfLines={1}
                    style={{ color: colors.text, fontWeight: '800', fontSize: 14 }}
                  >
                    {displayName}
                  </RNText>
                  <Text variant="bodySmall" style={{ color: colors.textSecondary }}>
                    {isAuthenticated ? 'Signed In • Cloud Sync' : 'Guest Session'}
                  </Text>
                </View>
                {isAuthenticated ? (
                  <Button
                    compact
                    mode="text"
                    textColor={colors.crimson}
                    onPress={() => {
                      logout();
                    }}
                  >
                    Sign Out
                  </Button>
                ) : (
                  <Button
                    compact
                    mode="contained-tonal"
                    buttonColor={colors.primaryMuted}
                    textColor={isDark ? colors.primaryLight : colors.primaryDark}
                    onPress={() => {
                      closeAnimated();
                      openAuthModal('Sign in to sync your GamerBase watchlist and profile.');
                    }}
                  >
                    Sign In
                  </Button>
                )}
              </Surface>
            </View>

            <Divider style={{ backgroundColor: colors.border }} />

            <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }}>
              <Drawer.Section title="PC Game Database">
                <Drawer.Item
                  label="Discover Games"
                  icon="filmstrip"
                  active={isRouteActive('index')}
                  onPress={() => navigateTo('/(tabs)')}
                />
                <Drawer.Item
                  label="My Watchlist"
                  icon="bookmark-multiple"
                  active={isRouteActive('watchlist')}
                  onPress={() => navigateTo('/(tabs)/watchlist')}
                  right={() =>
                    watchlistCount > 0 ? (
                      <Badge
                        size={20}
                        style={{
                          backgroundColor: colors.primary,
                          color: '#FFFFFF',
                          alignSelf: 'center',
                        }}
                      >
                        {watchlistCount}
                      </Badge>
                    ) : null
                  }
                />
                <Drawer.Item
                  label="Community & Reviews"
                  icon="forum"
                  active={isRouteActive('community')}
                  onPress={() =>
                    navigateTo('/(tabs)/community', () => setActiveSegment('FEED'))
                  }
                />
                <Drawer.Item
                  label="FPS Benchmarks"
                  icon="speedometer"
                  active={isRouteActive('benchmarks')}
                  onPress={() => navigateTo('/(tabs)/benchmarks')}
                />
              </Drawer.Section>

              <Drawer.Section title="Hardware & Squads">
                <Drawer.Item
                  label="Hardware Calculators"
                  icon="calculator-variant"
                  active={isRouteActive('calculators')}
                  onPress={() => navigateTo('/(tabs)/calculators')}
                />
                <Drawer.Item
                  label="Squad Finder Lobbies"
                  icon="account-group"
                  active={isRouteActive('squads')}
                  onPress={() => navigateTo('/(tabs)/squads')}
                />
                <Drawer.Item
                  label="My Profile & Rig"
                  icon="account-circle"
                  onPress={() =>
                    navigateTo('/(tabs)/community', () => setActiveSegment('PROFILE'))
                  }
                />
              </Drawer.Section>

              <Drawer.Section title="Appearance & Legal" showDivider={false}>
                <View style={styles.themeSwitchRow}>
                  <Text variant="labelLarge" style={{ color: colors.text, fontWeight: '700' }}>
                    {isDark ? 'Dark Emerald Theme' : 'Light Clean Theme'}
                  </Text>
                  <Switch value={isDark} onValueChange={toggleTheme} color={colors.primary} />
                </View>
                <Drawer.Item
                  label="Overview, Privacy & Support"
                  icon="shield-check"
                  onPress={() => navigateTo('/modal')}
                />
              </Drawer.Section>
            </ScrollView>
          </Surface>
        </Animated.View>
      </View>
    </Portal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  drawerContainer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
  },
  drawerSurface: {
    flex: 1,
    borderRightWidth: 1,
    borderTopRightRadius: 20,
    borderBottomRightRadius: 20,
    overflow: 'hidden',
  },
  headerBlock: {
    paddingHorizontal: 16,
    paddingBottom: 14,
    gap: 12,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  profileTile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: 14,
    borderWidth: 1,
  },
  themeSwitchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 28,
    paddingVertical: 10,
  },
});
