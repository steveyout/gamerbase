import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text as RNText,
  useWindowDimensions,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Button, Chip, Surface, Text } from 'react-native-paper';
import { MaterialRipple } from '../../src/components/MaterialRipple';
import { GameCard } from '../../src/components/GameCard';
import { gamesApi } from '../../src/services/apiServices';
import { useAuthStore } from '../../src/store/useAuthStore';
import { useGameCatalogStore } from '../../src/store/useGameCatalogStore';
import { useThemeStore } from '../../src/store/useThemeStore';
import {
  useWatchlistStore,
  WatchlistEntry,
  WatchlistStatus,
} from '../../src/store/useWatchlistStore';
import { Game } from '../../src/types';

type FilterTab = 'all' | WatchlistStatus;

const STATUS_TABS: { key: FilterTab; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'plan_to_play', label: 'Plan to Play' },
  { key: 'playing', label: 'Playing' },
  { key: 'completed', label: 'Completed' },
  { key: 'favorite', label: 'Favorites' },
];

const NEXT_STATUS_MAP: Record<WatchlistStatus, WatchlistStatus> = {
  plan_to_play: 'playing',
  playing: 'completed',
  completed: 'favorite',
  favorite: 'plan_to_play',
};

const STATUS_LABEL_MAP: Record<WatchlistStatus, string> = {
  plan_to_play: 'Plan to Play',
  playing: 'Playing',
  completed: 'Completed',
  favorite: 'Favorite',
};

export default function WatchlistScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const numColumns = width >= 720 ? 3 : 2;
  const gridCardWidth = Math.max(
    136,
    Math.floor((width - 32 - (numColumns - 1) * 10) / numColumns)
  );

  const { colors, isDark } = useThemeStore();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const openGameDetails = useGameCatalogStore((s) => s.openGameDetails);
  const { items, isSyncing, restoreWatchlist, updateStatus } = useWatchlistStore();

  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [recommendations, setRecommendations] = useState<
    Array<Game & { matchReason?: string; matchPercent?: number; estimatedFps?: number }>
  >([]);

  const loadRecommendations = useCallback(async () => {
    try {
      const excludeSlugs = items.map((i) => i.game.slug).filter(Boolean);
      const recs = await gamesApi.getRecommendations({
        mode: 'rig_optimal',
        limit: 8,
        excludeSlugs,
      });
      setRecommendations(recs);
    } catch {
      // Keep UI clean if offline
    }
  }, [items]);

  useEffect(() => {
    restoreWatchlist(isAuthenticated);
  }, [isAuthenticated, restoreWatchlist]);

  useEffect(() => {
    loadRecommendations();
  }, [loadRecommendations]);

  const counts = useMemo(() => {
    const map: Record<FilterTab, number> = {
      all: items.length,
      plan_to_play: 0,
      playing: 0,
      completed: 0,
      favorite: 0,
    };
    for (const entry of items) {
      if (map[entry.status] !== undefined) {
        map[entry.status]++;
      }
    }
    return map;
  }, [items]);

  const filteredEntries = useMemo(() => {
    if (activeTab === 'all') return items;
    return items.filter((entry) => entry.status === activeTab);
  }, [items, activeTab]);

  const openDiscover = () => {
    router.push('/(tabs)');
  };

  const cycleStatus = (entry: WatchlistEntry) => {
    const nextStatus = NEXT_STATUS_MAP[entry.status] || 'plan_to_play';
    updateStatus(entry.game.slug, nextStatus, isAuthenticated);
  };

  const renderHeader = () => (
    <View style={styles.headerWrap}>
      {/* Hero Banner */}
      <Surface
        elevation={1}
        style={[
          styles.heroCard,
          { backgroundColor: colors.backgroundCard, borderColor: colors.border },
        ]}
      >
        <LinearGradient
          colors={
            isDark
              ? ['rgba(0, 167, 111, 0.16)', 'rgba(0, 120, 103, 0.04)', 'rgba(20, 26, 33, 0)']
              : ['rgba(0, 167, 111, 0.12)', 'rgba(0, 167, 111, 0.02)', 'rgba(255, 255, 255, 0)']
          }
          style={styles.heroGradient}
        >
          <View style={styles.overlineRow}>
            <Ionicons name="bookmark" size={14} color="#00A76F" />
            <Text style={styles.overlineText}>GAMERBASE WATCHLIST & BACKLOG</Text>
          </View>
          <Text variant="titleLarge" style={[styles.heroTitle, { color: colors.text }]}>
            Your Game Watchlist ({items.length})
          </Text>
          <Text variant="bodySmall" style={[styles.heroSub, { color: colors.textSecondary }]}>
            Track games you plan to play, currently playing, completed runs, and favorites.
          </Text>
        </LinearGradient>
      </Surface>

      {/* Filter Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterScroll}
      >
        {STATUS_TABS.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <Chip
              key={tab.key}
              mode={active ? 'flat' : 'outlined'}
              selected={active}
              onPress={() => setActiveTab(tab.key)}
              style={active ? { backgroundColor: colors.primary } : undefined}
              textStyle={active ? { color: '#FFFFFF', fontWeight: '800' } : undefined}
            >
              {tab.label} ({counts[tab.key]})
            </Chip>
          );
        })}
      </ScrollView>
    </View>
  );

  const renderFooter = () => {
    if (recommendations.length === 0) return null;
    return (
      <View style={styles.recsSection}>
        <View style={styles.recsHeader}>
          <View style={styles.recsHeaderLeft}>
            <Ionicons name="sparkles-outline" size={16} color="#00A76F" />
            <Text style={[styles.recsTitle, { color: colors.text }]}>
              Recommended For You
            </Text>
          </View>
          <Text style={[styles.recsHint, { color: colors.textSecondary }]}>
            Swipe →
          </Text>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.recsScroll}
        >
          {recommendations.map((rec, idx) => (
            <GameCard
              key={`wl-rec-${rec.id || rec.slug}`}
              game={rec}
              index={idx}
              variant="carousel"
              matchTag={
                rec.matchPercent
                  ? `${rec.matchPercent}% Match`
                  : rec.estimatedFps
                    ? `${rec.estimatedFps} FPS`
                    : undefined
              }
              onScanClearance={(g) => {
                openGameDetails(g, 'CLEARANCE');
                router.push('/(tabs)');
              }}
              onViewDetails={(g) => {
                openGameDetails(g, 'OVERVIEW');
                router.push('/(tabs)');
              }}
            />
          ))}
        </ScrollView>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        key={`watchlist-grid-${numColumns}`}
        data={filteredEntries}
        numColumns={numColumns}
        keyExtractor={(entry) => entry.game.slug || String(entry.game.id)}
        ListHeaderComponent={renderHeader}
        ListFooterComponent={renderFooter}
        contentContainerStyle={styles.listContent}
        columnWrapperStyle={styles.gridRow}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isSyncing}
            onRefresh={() => {
              restoreWatchlist(isAuthenticated);
              loadRecommendations();
            }}
            tintColor="#00A76F"
            colors={['#00A76F']}
          />
        }
        renderItem={({ item, index }) => (
          <View style={{ width: gridCardWidth }}>
            <GameCard
              game={item.game}
              index={index}
              variant="grid"
              matchTag={STATUS_LABEL_MAP[item.status]}
              onScanClearance={(g) => {
                openGameDetails(g, 'CLEARANCE');
                router.push('/(tabs)');
              }}
              onViewDetails={(g) => {
                openGameDetails(g, 'OVERVIEW');
                router.push('/(tabs)');
              }}
            />
            <MaterialRipple
              style={[
                styles.statusCycleBtn,
                {
                  backgroundColor: colors.backgroundCard,
                  borderColor: colors.border,
                },
              ]}
              onPress={() => cycleStatus(item)}
            >
              <Ionicons name="sync-outline" size={12} color="#00A76F" />
              <RNText
                style={[styles.statusCycleText, { color: colors.textSecondary }]}
                numberOfLines={1}
              >
                Status: {STATUS_LABEL_MAP[item.status]}
              </RNText>
            </MaterialRipple>
          </View>
        )}
        ListEmptyComponent={
          <Surface
            elevation={1}
            style={[
              styles.emptyCard,
              { backgroundColor: colors.backgroundCard, borderColor: colors.border },
            ]}
          >
            <Ionicons name="bookmark-outline" size={40} color="#00A76F" />
            <Text variant="titleMedium" style={[styles.emptyTitle, { color: colors.text }]}>
              {activeTab === 'all'
                ? 'Your Watchlist is Empty'
                : `No "${STATUS_LABEL_MAP[activeTab as WatchlistStatus]}" Games`}
            </Text>
            <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
              Tap the + bookmark ribbon on any PC game card to add it to your GamerBase backlog.
            </Text>
            <Button
              mode="contained"
              icon="gamepad-variant-outline"
              onPress={openDiscover}
              style={{ marginTop: 16, borderRadius: 12 }}
            >
              Explore PC Database
            </Button>
          </Surface>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 110,
  },
  headerWrap: {
    marginBottom: 12,
  },
  heroCard: {
    marginTop: 12,
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  heroGradient: {
    padding: 16,
  },
  overlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  overlineText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#00A76F',
    letterSpacing: 1.0,
  },
  heroTitle: {
    fontWeight: '900',
    letterSpacing: -0.3,
    marginBottom: 4,
  },
  heroSub: {
    lineHeight: 17,
  },
  filterScroll: {
    paddingTop: 12,
    gap: 8,
  },
  gridRow: {
    gap: 10,
    justifyContent: 'flex-start',
  },
  statusCycleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 10,
    borderWidth: 1,
    marginTop: -6,
    marginBottom: 14,
  },
  statusCycleText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  emptyCard: {
    alignItems: 'center',
    padding: 28,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 8,
  },
  emptyTitle: {
    fontWeight: '900',
    marginTop: 10,
    textAlign: 'center',
  },
  emptySub: {
    fontSize: 12.5,
    lineHeight: 18,
    marginTop: 6,
    textAlign: 'center',
  },
  recsSection: {
    marginTop: 18,
  },
  recsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  recsHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  recsTitle: {
    fontSize: 14.5,
    fontWeight: '900',
    flexShrink: 1,
  },
  recsHint: {
    fontSize: 11,
    fontWeight: '700',
  },
  recsScroll: {
    paddingRight: 8,
    paddingBottom: 6,
  },
});
