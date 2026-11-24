import React, { useState } from 'react';
import {
  Modal,
  StyleSheet,
  Text,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { THEME } from '../constants/theme';
import { useAuthStore } from '../store/useAuthStore';
import { useCommunityStore } from '../store/useCommunityStore';
import { useThemeStore } from '../store/useThemeStore';
import { MaterialRipple } from './MaterialRipple';

interface TabItemConfig {
  name: string;
  label: string;
  iconOutline: keyof typeof Ionicons.glyphMap;
  iconFilled: keyof typeof Ionicons.glyphMap;
}

// 4 Primary Navigation Tabs + Center Create/Squads Button
const TABS: TabItemConfig[] = [
  {
    name: 'index',
    label: 'Discover',
    iconOutline: 'film-outline',
    iconFilled: 'film',
  },
  {
    name: 'watchlist',
    label: 'Watchlist',
    iconOutline: 'bookmark-outline',
    iconFilled: 'bookmark',
  },
  {
    name: 'community',
    label: 'Community',
    iconOutline: 'chatbubbles-outline',
    iconFilled: 'chatbubbles',
  },
  {
    name: 'benchmarks',
    label: 'Benchmarks',
    iconOutline: 'speedometer-outline',
    iconFilled: 'speedometer',
  },
];

export interface MaterialBottomTabBarProps {
  state: {
    index: number;
    routes: Array<{ key: string; name: string }>;
  };
  navigation?: any;
  descriptors?: any;
  navigateToTab?: (routeKey: string) => void;
  insets?: any;
}

export const MaterialBottomTabBar: React.FC<MaterialBottomTabBarProps> = ({
  state,
  navigation,
  navigateToTab,
}) => {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { isDark, colors } = useThemeStore();
  const { requireAuth } = useAuthStore();
  const setActiveSegment = useCommunityStore((s) => s.setActiveSegment);
  const [speedDialOpen, setSpeedDialOpen] = useState(false);

  const currentRouteName = state.routes[state.index]?.name;

  const handleTabPress = (routeName: string, isFocused: boolean) => {
    if (routeName === 'community') {
      setActiveSegment('FEED');
    }

    if (isFocused) return;

    if (navigation && typeof navigation.navigate === 'function') {
      navigation.navigate(routeName);
      return;
    }

    if (typeof navigateToTab === 'function') {
      const targetRoute = state.routes.find((r) => r.name === routeName);
      if (targetRoute) {
        navigateToTab(targetRoute.key);
        return;
      }
    }

    if (routeName === 'index') {
      router.push('/(tabs)');
    } else {
      router.push(`/(tabs)/${routeName}` as any);
    }
  };

  const renderTab = (tab: TabItemConfig) => {
    const isFocused = currentRouteName === tab.name;
    const activeColor = isDark ? colors.primaryLight : colors.primary;
    const inactiveColor = colors.textSecondary;

    return (
      <MaterialRipple
        key={tab.name}
        rippleColor="rgba(0, 167, 111, 0.22)"
        style={styles.tabItem}
        onPress={() => handleTabPress(tab.name, isFocused)}
      >
        <View style={[styles.iconWrap, isFocused && { backgroundColor: colors.primaryMuted }]}>
          <Ionicons
            name={isFocused ? tab.iconFilled : tab.iconOutline}
            size={21}
            color={isFocused ? activeColor : inactiveColor}
          />
        </View>
        <Text
          numberOfLines={1}
          style={[
            styles.tabLabel,
            { color: isFocused ? activeColor : inactiveColor },
            isFocused && styles.tabLabelActive,
          ]}
        >
          {tab.label}
        </Text>
        {isFocused ? (
          <View style={[styles.activeDot, { backgroundColor: activeColor }]} />
        ) : (
          <View style={styles.inactiveDotPlaceholder} />
        )}
      </MaterialRipple>
    );
  };

  return (
    <>
      <View
        style={[
          styles.outerWrapper,
          {
            backgroundColor: colors.background,
            paddingBottom: Math.max(insets.bottom, 10),
          },
        ]}
      >
        {/* Material Design 3 Docked Pill Surface */}
        <View
          style={[
            styles.dockBar,
            {
              backgroundColor: colors.backgroundCard,
              borderColor: colors.border,
              shadowColor: isDark ? '#000000' : '#1C252E',
            },
          ]}
        >
          {/* Inner subtle top rim highlight */}
          <LinearGradient
            colors={
              isDark
                ? ['rgba(91, 228, 155, 0.14)', 'rgba(0, 167, 111, 0.0)']
                : ['rgba(0, 167, 111, 0.08)', 'rgba(0, 167, 111, 0.0)']
            }
            style={styles.topRimGlow}
            pointerEvents="none"
          />

          {/* Left Pair: Games & Squads */}
          {renderTab(TABS[0])}
          {renderTab(TABS[1])}

          {/* Center Raised Material 3 FAB: Post */}
          <View style={styles.fabWrapper}>
            <View style={styles.fabGlowHalo} pointerEvents="none" />

            <MaterialRipple
              borderless
              rippleColor="rgba(255, 255, 255, 0.38)"
              style={[
                styles.fabOuterRing,
                {
                  borderColor: isDark ? 'rgba(91, 228, 155, 0.45)' : 'rgba(0, 167, 111, 0.35)',
                  backgroundColor: colors.backgroundCard,
                },
              ]}
              onPress={() => setSpeedDialOpen(true)}
            >
              <LinearGradient
                colors={['#5BE49B', '#00A76F', '#007867']}
                start={{ x: 0.15, y: 0 }}
                end={{ x: 0.85, y: 1 }}
                style={styles.fabGradient}
              >
                <Ionicons name="add" size={24} color="#FFFFFF" style={styles.fabIcon} />
                <Text style={styles.fabText}>Post</Text>
              </LinearGradient>
            </MaterialRipple>
          </View>

          {/* Right Pair: Community & Benchmarks */}
          {renderTab(TABS[2])}
          {renderTab(TABS[3])}
        </View>
      </View>

      {/* Center FAB Material Speed-Dial Modal */}
      <Modal
        visible={speedDialOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setSpeedDialOpen(false)}
      >
        <TouchableWithoutFeedback onPress={() => setSpeedDialOpen(false)}>
          <View style={styles.speedDialOverlay}>
            <View
              style={[
                styles.speedDialSheet,
                {
                  backgroundColor: colors.backgroundCard,
                  borderColor: colors.border,
                  paddingBottom: Math.max(insets.bottom, 24),
                },
              ]}
            >
              <View style={[styles.speedDialDragHandle, { backgroundColor: colors.primary }]} />

              <Text style={[styles.speedDialTitle, { color: colors.textSecondary }]}>
                CREATE & SHARE
              </Text>

              {/* Action 1: Create Discussion Post */}
              <MaterialRipple
                style={[
                  styles.speedDialItem,
                  {
                    backgroundColor: colors.backgroundElevated,
                    borderColor: colors.border,
                  },
                ]}
                onPress={() => {
                  setSpeedDialOpen(false);
                  requireAuth('Sign in to publish a new community post.', () => {
                    router.push('/posts/create');
                  });
                }}
              >
                <LinearGradient
                  colors={THEME.gradients.primary}
                  style={styles.speedDialIconBox}
                >
                  <Ionicons name="create-outline" size={22} color="#FFFFFF" />
                </LinearGradient>
                <View style={styles.speedDialTextBox}>
                  <Text style={[styles.speedDialActionTitle, { color: colors.text }]}>
                    New Community Post
                  </Text>
                  <Text style={[styles.speedDialActionSub, { color: colors.textSecondary }]}>
                    Share a PC guide, question, or gaming setup
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
              </MaterialRipple>

              {/* Action 2: Host Squad Lobby */}
              <MaterialRipple
                style={[
                  styles.speedDialItem,
                  {
                    backgroundColor: colors.backgroundElevated,
                    borderColor: colors.border,
                  },
                ]}
                onPress={() => {
                  setSpeedDialOpen(false);
                  requireAuth('Sign in to host a squad room.', () => {
                    router.push('/squad/create');
                  });
                }}
              >
                <View
                  style={[
                    styles.speedDialIconBox,
                    { backgroundColor: colors.primaryMuted },
                  ]}
                >
                  <Ionicons name="people" size={20} color={colors.primary} />
                </View>
                <View style={styles.speedDialTextBox}>
                  <Text style={[styles.speedDialActionTitle, { color: colors.text }]}>
                    Host Squad Lobby
                  </Text>
                  <Text style={[styles.speedDialActionSub, { color: colors.textSecondary }]}>
                    Rally teammates for PUBG, Valorant, CS2
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
              </MaterialRipple>

              {/* Action 3: Submit Benchmark */}
              <MaterialRipple
                style={[
                  styles.speedDialItem,
                  {
                    backgroundColor: colors.backgroundElevated,
                    borderColor: colors.border,
                  },
                ]}
                onPress={() => {
                  setSpeedDialOpen(false);
                  requireAuth('Sign in to submit an FPS benchmark.', () => {
                    router.push('/benchmarks/submit');
                  });
                }}
              >
                <View
                  style={[
                    styles.speedDialIconBox,
                    { backgroundColor: colors.purpleMuted },
                  ]}
                >
                  <Ionicons name="speedometer" size={20} color={colors.purple} />
                </View>
                <View style={styles.speedDialTextBox}>
                  <Text style={[styles.speedDialActionTitle, { color: colors.text }]}>
                    Submit FPS Benchmark
                  </Text>
                  <Text style={[styles.speedDialActionSub, { color: colors.textSecondary }]}>
                    Record your PC's average & 1% low FPS
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
              </MaterialRipple>

              {/* Action 4: Squad Finder Lobbies */}
              <MaterialRipple
                style={[
                  styles.speedDialItem,
                  {
                    backgroundColor: colors.backgroundElevated,
                    borderColor: colors.border,
                  },
                ]}
                onPress={() => {
                  setSpeedDialOpen(false);
                  router.push('/(tabs)/squads');
                }}
              >
                <View
                  style={[
                    styles.speedDialIconBox,
                    { backgroundColor: colors.infoMuted },
                  ]}
                >
                  <Ionicons name="game-controller" size={20} color={colors.info} />
                </View>
                <View style={styles.speedDialTextBox}>
                  <Text style={[styles.speedDialActionTitle, { color: colors.text }]}>
                    Open Squad Finder
                  </Text>
                  <Text style={[styles.speedDialActionSub, { color: colors.textSecondary }]}>
                    Browse active voice rooms & LFG playmates
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
              </MaterialRipple>

              {/* Action 5: Hardware Calculators */}
              <MaterialRipple
                style={[
                  styles.speedDialItem,
                  {
                    backgroundColor: colors.backgroundElevated,
                    borderColor: colors.border,
                  },
                ]}
                onPress={() => {
                  setSpeedDialOpen(false);
                  router.push('/(tabs)/calculators');
                }}
              >
                <View
                  style={[
                    styles.speedDialIconBox,
                    { backgroundColor: colors.amberMuted },
                  ]}
                >
                  <Ionicons name="calculator" size={20} color={colors.amber} />
                </View>
                <View style={styles.speedDialTextBox}>
                  <Text style={[styles.speedDialActionTitle, { color: colors.text }]}>
                    PC Hardware Calculators
                  </Text>
                  <Text style={[styles.speedDialActionSub, { color: colors.textSecondary }]}>
                    Bottleneck, GPU vs GPU, PSU wattage & display
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
              </MaterialRipple>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  outerWrapper: {
    paddingHorizontal: 12,
    paddingTop: 4,
  },
  dockBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    height: 64,
    borderRadius: 24,
    borderWidth: 1,
    paddingHorizontal: 6,
    position: 'relative',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.24,
    shadowRadius: 12,
    elevation: 10,
  },
  topRimGlow: {
    position: 'absolute',
    top: 0,
    left: 18,
    right: 18,
    height: 8,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    borderRadius: 16,
  },
  iconWrap: {
    paddingHorizontal: 12,
    paddingVertical: 3,
    borderRadius: 14,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 1,
    letterSpacing: 0.2,
  },
  tabLabelActive: {
    fontWeight: '800',
  },
  activeDot: {
    width: 14,
    height: 3,
    borderRadius: 2,
    marginTop: 2,
  },
  inactiveDotPlaceholder: {
    width: 14,
    height: 3,
    marginTop: 2,
  },
  fabWrapper: {
    width: 66,
    alignItems: 'center',
    justifyContent: 'center',
    top: -16,
    zIndex: 10,
    position: 'relative',
  },
  fabGlowHalo: {
    position: 'absolute',
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: 'rgba(0, 167, 111, 0.20)',
    top: -2,
    alignSelf: 'center',
    shadowColor: '#00A76F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
  fabOuterRing: {
    width: 62,
    height: 62,
    borderRadius: 31,
    borderWidth: 2,
    padding: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fabGradient: {
    width: '100%',
    height: '100%',
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 1,
  },
  fabIcon: {
    marginTop: 0,
  },
  fabText: {
    fontSize: 9.5,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.5,
    marginTop: -3,
    textTransform: 'uppercase',
  },
  speedDialOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 20, 26, 0.72)',
    justifyContent: 'flex-end',
  },
  speedDialSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    ...THEME.shadows.dialog,
  },
  speedDialDragHandle: {
    width: 44,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 16,
  },
  speedDialTitle: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 14,
    paddingHorizontal: 4,
  },
  speedDialItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 16,
    marginBottom: 10,
    borderWidth: 1,
  },
  speedDialIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  speedDialTextBox: {
    flex: 1,
  },
  speedDialActionTitle: {
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 2,
  },
  speedDialActionSub: {
    fontSize: 12,
    lineHeight: 16,
  },
});
