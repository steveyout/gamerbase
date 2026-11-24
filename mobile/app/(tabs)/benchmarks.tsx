import React, { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { THEME } from '../../src/constants/theme';
import { Card } from '../../src/components/Card';
import { Badge } from '../../src/components/Badge';
import { MaterialRipple } from '../../src/components/MaterialRipple';
import { BenchmarkCardSkeleton } from '../../src/components/Skeleton';
import { benchmarksApi } from '../../src/services/apiServices';
import { useAuthStore } from '../../src/store/useAuthStore';
import { useThemeStore } from '../../src/store/useThemeStore';
import { BenchmarkAggregate } from '../../src/types';

export default function BenchmarksScreen() {
  const router = useRouter();
  const { colors } = useThemeStore();
  const { requireAuth } = useAuthStore();

  const [benchmarks, setBenchmarks] = useState<(BenchmarkAggregate & { gameTitle: string })[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [resolutionFilter, setResolutionFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchBenchmarks = useCallback(async () => {
    setIsLoading(true);
    try {
      const apiData = await benchmarksApi.listBenchmarks({
        resolution: resolutionFilter !== 'ALL' ? resolutionFilter : undefined,
      });
      if (Array.isArray(apiData)) {
        setBenchmarks(apiData);
      }
    } catch {
      // Handled gracefully
    } finally {
      setIsLoading(false);
    }
  }, [resolutionFilter]);

  useEffect(() => {
    fetchBenchmarks();
  }, [fetchBenchmarks]);

  useFocusEffect(
    useCallback(() => {
      fetchBenchmarks();
    }, [fetchBenchmarks])
  );

  const filtered = benchmarks.filter((item) => {
    const matchesRes =
      resolutionFilter === 'ALL' ||
      item.resolution.toLowerCase() === resolutionFilter.toLowerCase();
    const matchesSearch =
      !searchQuery.trim() ||
      item.gameTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.gpu.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.cpu.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesRes && matchesSearch;
  });

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Search & Submit Benchmark Header */}
      <View style={styles.header}>
        <View
          style={[
            styles.searchBar,
            { backgroundColor: colors.backgroundCard, borderColor: colors.border },
          ]}>
          <Ionicons name="search" size={16} color="#00A76F" />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Search GPU, CPU, or game FPS..."
            placeholderTextColor={colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <MaterialRipple borderless onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={16} color={colors.textMuted} />
            </MaterialRipple>
          )}
        </View>

        <MaterialRipple
          style={styles.submitBtnWrap}
          rippleColor="rgba(255, 255, 255, 0.35)"
          onPress={() =>
            requireAuth('Sign in to submit an FPS benchmark for your PC.', () => {
              router.push('/benchmarks/submit');
            })
          }>
          <LinearGradient
            colors={['#00A76F', '#007867']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.submitBtn}>
            <Ionicons name="add-circle" size={18} color="#FFFFFF" />
            <Text style={styles.submitBtnText}>Submit FPS</Text>
          </LinearGradient>
        </MaterialRipple>
      </View>

      {/* Resolution Selector Chips + Quick Calculator Jump */}
      <View style={styles.resFilterBar}>
        {['ALL', '1080p', '1440p', '4K'].map((res) => (
          <MaterialRipple
            key={res}
            style={[
              styles.resChip,
              { backgroundColor: colors.backgroundCard, borderColor: colors.border },
              resolutionFilter === res && styles.resChipActive,
            ]}
            rippleColor="rgba(0, 167, 111, 0.25)"
            onPress={() => setResolutionFilter(res)}>
            <Text
              style={[
                styles.resChipText,
                { color: colors.textSecondary },
                resolutionFilter === res && styles.resChipTextActive,
              ]}>
              {res === 'ALL' ? 'All Res' : res}
            </Text>
          </MaterialRipple>
        ))}

        <MaterialRipple
          style={styles.calcShortcutChip}
          onPress={() => router.push('/(tabs)/calculators')}>
          <Ionicons name="calculator-outline" size={13} color="#FFAB00" />
          <Text style={styles.calcShortcutText}>Calculators</Text>
        </MaterialRipple>
      </View>

      {/* Benchmark Cards */}
      <FlatList
        data={isLoading && benchmarks.length === 0 ? [] : filtered}
        keyExtractor={(item, idx) => `${item.id || idx}-${item.gpu}-${item.gameTitle}`}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isLoading && benchmarks.length > 0}
            onRefresh={fetchBenchmarks}
            tintColor="#00A76F"
            colors={['#00A76F']}
          />
        }
        ListHeaderComponent={
          isLoading && benchmarks.length === 0 ? (
            <View>
              <BenchmarkCardSkeleton />
              <BenchmarkCardSkeleton />
              <BenchmarkCardSkeleton />
            </View>
          ) : undefined
        }
        ListEmptyComponent={
          !isLoading ? (
            <View style={{ alignItems: 'center', paddingVertical: 48 }}>
              <Ionicons name="speedometer-outline" size={42} color={colors.textMuted} />
              <Text style={{ color: colors.text, fontSize: 16, fontWeight: '800', marginTop: 10 }}>
                No FPS benchmarks found
              </Text>
              <Text style={{ color: colors.textSecondary, fontSize: 12, marginTop: 4 }}>
                Submit your PC FPS run or clear your resolution filter.
              </Text>
            </View>
          ) : undefined
        }
        renderItem={({ item, index }) => {
          const low01 =
            item.zeroPointOnePercentLow || Math.round(item.onePercentLow * 0.85);
          const avgBarPct = Math.min((item.avgFps / 300) * 100, 100);
          const low1BarPct = Math.min((item.onePercentLow / 300) * 100, 100);
          const low01BarPct = Math.min((low01 / 300) * 100, 100);

          return (
            <Card delay={Math.min(index * 45, 250)} style={styles.card}>
              {/* Game & Resolution Header with Cover Thumbnail */}
              <View style={styles.cardTop}>
                {item.coverUrl && (
                  <Image source={{ uri: item.coverUrl }} style={styles.gameThumb} />
                )}
                <View style={styles.gameInfo}>
                  <Text style={[styles.gameName, { color: colors.text }]} numberOfLines={1}>
                    {item.gameTitle}
                  </Text>
                  <Text style={[styles.presetText, { color: colors.textSecondary }]}>
                    Preset:{' '}
                    <Text style={{ color: '#00A76F', fontWeight: '800' }}>{item.preset}</Text>
                  </Text>
                </View>

                <Badge label={item.resolution} variant="green" />
              </View>

              {/* Hardware Pair */}
              <View
                style={[
                  styles.hardwarePair,
                  { backgroundColor: colors.backgroundElevated, borderColor: colors.border },
                ]}>
                <View style={styles.hwItem}>
                  <Ionicons name="hardware-chip" size={14} color="#00A76F" />
                  <Text style={[styles.hwText, { color: colors.text }]} numberOfLines={1}>
                    {item.gpu}
                  </Text>
                </View>
                <View style={styles.hwItem}>
                  <Ionicons name="speedometer-outline" size={14} color="#00B8D9" />
                  <Text style={[styles.hwText, { color: colors.text }]} numberOfLines={1}>
                    {item.cpu}
                  </Text>
                </View>
              </View>

              {/* FPS Metric Triad + Progress Bars */}
              <View
                style={[
                  styles.metricsGrid,
                  { backgroundColor: colors.backgroundElevated, borderColor: colors.border },
                ]}>
                <View style={styles.metricBox}>
                  <Text style={[styles.metricLabel, { color: colors.textMuted }]}>AVG FPS</Text>
                  <Text style={[styles.metricValue, { color: '#00A76F' }]}>
                    {item.avgFps}
                  </Text>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        { width: `${avgBarPct}%`, backgroundColor: '#00A76F' },
                      ]}
                    />
                  </View>
                </View>

                <View style={styles.metricBox}>
                  <Text style={[styles.metricLabel, { color: colors.textMuted }]}>1% LOW</Text>
                  <Text style={[styles.metricValue, { color: '#5BE49B' }]}>
                    {item.onePercentLow}
                  </Text>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        { width: `${low1BarPct}%`, backgroundColor: '#5BE49B' },
                      ]}
                    />
                  </View>
                </View>

                <View style={styles.metricBox}>
                  <Text style={[styles.metricLabel, { color: colors.textMuted }]}>0.1% LOW</Text>
                  <Text style={[styles.metricValue, { color: '#FFAB00' }]}>
                    {low01}
                  </Text>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        { width: `${low01BarPct}%`, backgroundColor: '#FFAB00' },
                      ]}
                    />
                  </View>
                </View>
              </View>

              {/* Verified Samples Count */}
              <View style={[styles.cardFooter, { borderTopColor: colors.border }]}>
                <View style={styles.footerLeft}>
                  <Ionicons name="shield-checkmark" size={13} color="#00A76F" />
                  <Text style={[styles.samplesText, { color: colors.textSecondary }]}>
                    Verified across {item.samplesCount} community PC runs
                  </Text>
                </View>
                <Badge label="VERIFIED" variant="emerald" />
              </View>
            </Card>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: THEME.spacing.lg,
    paddingTop: THEME.spacing.md,
    paddingBottom: THEME.spacing.sm,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
    height: 44,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 8,
  },
  submitBtnWrap: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    height: 44,
    gap: 5,
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
  },
  resFilterBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: THEME.spacing.lg,
    gap: 7,
    marginBottom: THEME.spacing.sm,
  },
  resChip: {
    paddingHorizontal: 12,
    paddingVertical: 6.5,
    borderRadius: THEME.borderRadius.full,
    borderWidth: 1,
  },
  resChipActive: {
    backgroundColor: 'rgba(0, 167, 111, 0.16)',
    borderColor: '#00A76F',
  },
  resChipText: {
    fontSize: 11,
    fontWeight: '700',
  },
  resChipTextActive: {
    color: '#00A76F',
    fontWeight: '800',
  },
  calcShortcutChip: {
    marginLeft: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6.5,
    borderRadius: THEME.borderRadius.full,
    backgroundColor: 'rgba(255, 171, 0, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255, 171, 0, 0.35)',
  },
  calcShortcutText: {
    color: '#FFAB00',
    fontSize: 11,
    fontWeight: '800',
  },
  listContent: {
    padding: THEME.spacing.lg,
    paddingTop: 4,
    paddingBottom: 110,
    gap: THEME.spacing.md,
  },
  card: {
    marginBottom: THEME.spacing.xs,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  gameThumb: {
    width: 40,
    height: 52,
    borderRadius: 8,
    marginRight: 12,
    backgroundColor: '#0E161B',
  },
  gameInfo: {
    flex: 1,
    marginRight: 8,
  },
  gameName: {
    fontSize: 16,
    fontWeight: '900',
    marginBottom: 3,
  },
  presetText: {
    fontSize: 12,
  },
  hardwarePair: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  hwItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  hwText: {
    fontSize: 11.5,
    fontWeight: '700',
    flex: 1,
  },
  metricsGrid: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    gap: 12,
  },
  metricBox: {
    flex: 1,
    alignItems: 'center',
  },
  metricLabel: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  metricValue: {
    fontSize: 20,
    fontWeight: '900',
    marginBottom: 6,
  },
  barTrack: {
    width: '100%',
    height: 4,
    backgroundColor: 'rgba(145, 158, 171, 0.25)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 2,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingTop: 10,
  },
  footerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  samplesText: {
    fontSize: 11,
    fontWeight: '600',
  },
});
