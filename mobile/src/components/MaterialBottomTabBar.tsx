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

// 4 Core Navigation Tabs + Center Post Button
const TABS: TabItemConfig[] = [
  {
    name: 'can-i-run-it',
    label: 'Games',
    iconOutline: 'game-controller-outline',
    iconFilled: 'game-controller',
  },
  {
    name: 'index',
    label: 'Squads',
    iconOutline: 'people-outline',
    iconFilled: 'people',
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
    const activeColor = isDark ? '#00E676' : '#00A76F';
    const inactiveColor = isDark ? '#709486' : '#58786C';

    return (
      <MaterialRipple
        key={tab.name}
        rippleColor="rgba(0, 230, 118, 0.25)"
        style={styles.tabItem}
        onPress={() => handleTabPress(tab.name, isFocused)}
      >
        <View style={[styles.iconWrap, isFocused && styles.iconWrapActive]}>
          <Ionicons
            name={isFocused ? tab.iconFilled : tab.iconOutline}
            size={22}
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
        {/* Docked / Floating Pill Bar with Enhanced Glowing Emerald Border Outline */}
        <View
          style={[
            styles.dockBar,
            {
              backgroundColor: isDark ? '#0A1612' : '#FFFFFF',
              borderColor: isDark ? '#00E676' : '#00A76F',
            },
          ]}
        >
          {/* Inner subtle top rim highlight */}
          <LinearGradient
            colors={
              isDark
                ? ['rgba(105, 240, 174, 0.35)', 'rgba(0, 230, 118, 0.02)']
                : ['rgba(0, 167, 111, 0.18)', 'rgba(0, 167, 111, 0.0)']
            }
            style={styles.topRimGlow}
            pointerEvents="none"
          />

          {/* Left Pair: Games & Squads */}
          {renderTab(TABS[0])}
          {renderTab(TABS[1])}

          {/* Center Raised Big Circular Action Button: Post */}
          <View style={styles.fabWrapper}>
            {/* Diffuse green radial glow aura underneath the raised button */}
            <View style={styles.fabGlowHalo} pointerEvents="none" />
            <View style={styles.fabUnderGlow} pointerEvents="none" />

            <MaterialRipple
              borderless
              rippleColor="rgba(255, 255, 255, 0.38)"
              style={[
                styles.fabOuterRing,
                {
                  borderColor: isDark ? '#00E676' : '#00A76F',
                  backgroundColor: isDark ? '#0A1612' : '#FFFFFF',
                },
              ]}
              onPress={() => setSpeedDialOpen(true)}
            >
              <LinearGradient
                colors={['#69F0AE', '#00E676', '#00A76F']}
                start={{ x: 0.15, y: 0 }}
                end={{ x: 0.85, y: 1 }}
                style={styles.fabGradient}
              >
                <Ionicons name="add" size={24} color="#04180F" style={styles.fabIcon} />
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
                  backgroundColor: isDark ? '#0F1A15' : '#FFFFFF',
                  borderColor: isDark ? '#00E676' : '#00A76F',
                  paddingBottom: Math.max(insets.bottom, 24),
                },
              ]}
            >
              <View style={styles.speedDialDragHandle} />

              <Text style={[styles.speedDialTitle, { color: colors.textSecondary }]}>
                CREATE & SHARE
              </Text>

              {/* Action 1: Create Discussion Post */}
              <MaterialRipple
                style={[
                  styles.speedDialItem,
                  {
                    backgroundColor: isDark ? '#15251F' : '#F2F8F5',
                    borderColor: isDark ? 'rgba(0, 230, 118, 0.28)' : 'rgba(0, 167, 111, 0.25)',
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
                  colors={THEME.gradients.primaryLight}
                  style={styles.speedDialIconBox}
                >
                  <Ionicons name="create-outline" size={22} color="#051A10" />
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
                    backgroundColor: isDark ? '#15251F' : '#F2F8F5',
                    borderColor: isDark ? 'rgba(0, 230, 118, 0.28)' : 'rgba(0, 167, 111, 0.25)',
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
                    { backgroundColor: THEME.colors.primaryMuted },
                  ]}
                >
                  <Ionicons name="people" size={20} color={THEME.colors.primary} />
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
                    backgroundColor: isDark ? '#15251F' : '#F2F8F5',
                    borderColor: isDark ? 'rgba(0, 230, 118, 0.28)' : 'rgba(0, 167, 111, 0.25)',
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
                    { backgroundColor: THEME.colors.purpleMuted },
                  ]}
                >
                  <Ionicons name="speedometer" size={20} color={THEME.colors.purple} />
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

              {/* Action 4: Hardware Calculators */}
              <MaterialRipple
                style={[
                  styles.speedDialItem,
                  {
                    backgroundColor: isDark ? '#15251F' : '#F2F8F5',
                    borderColor: isDark ? 'rgba(0, 230, 118, 0.28)' : 'rgba(0, 167, 111, 0.25)',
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
                    { backgroundColor: THEME.colors.amberMuted },
                  ]}
                >
                  <Ionicons name="calculator" size={20} color={THEME.colors.amber} />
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
    paddingHorizontal: 10,
    paddingTop: 4,
  },
  dockBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    height: 64,
    borderRadius: 28,
    borderWidth: 1.8,
    paddingHorizontal: 6,
    position: 'relative',
    shadowColor: '#00E676',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 18,
  },
  topRimGlow: {
    position: 'absolute',
    top: 0,
    left: 18,
    right: 18,
    height: 10,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    borderRadius: 16,
  },
  iconWrap: {
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 12,
  },
  iconWrapActive: {
    backgroundColor: 'rgba(0, 230, 118, 0.12)',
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
    width: 68,
    alignItems: 'center',
    justifyContent: 'center',
    top: -18,
    zIndex: 10,
    position: 'relative',
  },
  fabGlowHalo: {
    position: 'absolute',
    width: 74,
    height: 74,
    borderRadius: 37,
    backgroundColor: 'rgba(0, 230, 118, 0.26)',
    top: -5,
    alignSelf: 'center',
    shadowColor: '#00E676',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.85,
    shadowRadius: 16,
    elevation: 14,
  },
  fabUnderGlow: {
    position: 'absolute',
    bottom: -8,
    width: 46,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#00E676',
    opacity: 0.85,
    shadowColor: '#00E676',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 8,
  },
  fabOuterRing: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2.2,
    padding: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fabGradient: {
    width: '100%',
    height: '100%',
    borderRadius: 29,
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
    color: '#04180F',
    letterSpacing: 0.5,
    marginTop: -3,
    textTransform: 'uppercase',
  },
  speedDialOverlay: {
    flex: 1,
    backgroundColor: 'rgba(4, 10, 8, 0.8)',
    justifyContent: 'flex-end',
  },
  speedDialSheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 2,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    ...THEME.shadows.dialog,
  },
  speedDialDragHandle: {
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#00E676',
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
    borderWidth: 1.2,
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
