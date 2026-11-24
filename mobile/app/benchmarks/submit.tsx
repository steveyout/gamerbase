import React, { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { THEME, POPULAR_GAMES } from '../../src/constants/theme';
import { Card } from '../../src/components/Card';
import { MaterialRipple } from '../../src/components/MaterialRipple';
import { SearchSelectModal, SearchOption } from '../../src/components/SearchSelectModal';
import { benchmarksApi, calculatorsApi, gamesApi } from '../../src/services/apiServices';
import { useAuthStore } from '../../src/store/useAuthStore';
import { useThemeStore } from '../../src/store/useThemeStore';

export default function SubmitBenchmarkScreen() {
  const router = useRouter();
  const { colors } = useThemeStore();
  const { requireAuth } = useAuthStore();

  const [selectedGame, setSelectedGame] = useState<{ id: number; title: string; slug: string; coverUrl?: string }>({
    id: POPULAR_GAMES[0].id || 1,
    title: POPULAR_GAMES[0].title,
    slug: POPULAR_GAMES[0].slug,
  });
  const [gameModalVisible, setGameModalVisible] = useState(false);
  const [gameOptions, setGameOptions] = useState<SearchOption[]>([]);

  const [cpu, setCpu] = useState('AMD Ryzen 7 7800X3D');
  const [gpu, setGpu] = useState('NVIDIA GeForce RTX 4070 Super');
  const [gpuModalVisible, setGpuModalVisible] = useState(false);
  const [cpuModalVisible, setCpuModalVisible] = useState(false);
  const [gpuOptions, setGpuOptions] = useState<SearchOption[]>([]);
  const [cpuOptions, setCpuOptions] = useState<SearchOption[]>([]);

  const [ramGb, setRamGb] = useState('32');
  const [resolution, setResolution] = useState<'1080p' | '1440p' | '4K'>('1440p');
  const [preset, setPreset] = useState<'Low' | 'Medium' | 'High' | 'Ultra'>('High');
  const [avgFps, setAvgFps] = useState('112');
  const [onePercentLowFps, setOnePercentLowFps] = useState('86');
  const [dlssEnabled, setDlssEnabled] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [gamesRes, hw] = await Promise.all([
          gamesApi.listGames({ page: 1, limit: 25 }),
          calculatorsApi.searchHardware('', 'all'),
        ]);
        if (!mounted) return;
        if (gamesRes.games && gamesRes.games.length > 0) {
          const mapped: SearchOption[] = gamesRes.games.map((g) => ({
            id: g.id,
            label: g.title,
            sublabel: (g.genres && g.genres.join(', ')) || 'PC Game',
            coverUrl: g.coverUrl,
            badge: g.releaseDate?.slice(0, 4),
            data: g,
          }));
          setGameOptions(mapped);
        }
        if (hw.cpus && hw.cpus.length > 0) {
          const mappedCpus: SearchOption[] = hw.cpus.map((c) => ({
            id: c.id,
            label: `${c.brand ? c.brand + ' ' : ''}${c.model}`.trim(),
            sublabel: `${(c as any).cores || 8} Cores • ${(c as any).baseClockGhz || 4.2} GHz`,
            icon: 'hardware-chip-outline',
          }));
          setCpuOptions(mappedCpus);
        }
        if (hw.gpus && hw.gpus.length > 0) {
          const mappedGpus: SearchOption[] = hw.gpus.map((g) => ({
            id: g.id,
            label: `${g.brand ? g.brand + ' ' : ''}${g.model}`.trim(),
            sublabel: `${(g as any).vramGb || 12}GB VRAM • ${g.tdpWatts || 220}W TDP`,
            icon: 'speedometer-outline',
          }));
          setGpuOptions(mappedGpus);
        }
      } catch {
        // Fallbacks
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const handleSearchGamesAsync = async (query: string): Promise<SearchOption[]> => {
    try {
      const res = await gamesApi.listGames({ search: query, limit: 25 });
      return (res.games || []).map((g) => ({
        id: g.id,
        label: g.title,
        sublabel: (g.genres && g.genres.join(', ')) || 'PC Game',
        coverUrl: g.coverUrl,
        badge: g.releaseDate?.slice(0, 4),
        data: g,
      }));
    } catch {
      return [];
    }
  };

  const handleSubmit = () => {
    const avg = parseFloat(avgFps);
    const low = parseFloat(onePercentLowFps);

    if (isNaN(avg) || avg <= 0) {
      Alert.alert('Invalid Entry', 'Please enter a valid Average FPS number.');
      return;
    }
    if (isNaN(low) || low <= 0) {
      Alert.alert('Invalid Entry', 'Please enter a valid 1% Low FPS number.');
      return;
    }

    requireAuth('Sign in to submit your FPS benchmark.', async () => {
      try {
        setIsSubmitting(true);
        await benchmarksApi.submitBenchmark({
          gameId: selectedGame.id,
          gpu,
          cpu,
          ramGb: parseInt(ramGb, 10) || 32,
          resolution,
          preset,
          avgFps: avg,
          onePercentLowFps: low,
          dlssEnabled,
        });

        Alert.alert('Benchmark Submitted! ⚡', 'Your telemetry has been verified and added to the database.', [
          { text: 'View Benchmarks', onPress: () => router.replace('/(tabs)/benchmarks') },
        ]);
      } catch (err: any) {
        Alert.alert(
          'Submission Failed',
          err?.response?.data?.message || 'Unable to save benchmark right now. Please try again.'
        );
      } finally {
        setIsSubmitting(false);
      }
    });
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled">
      {/* 1. Searchable Game Selection */}
      <Text style={styles.label}>1. TARGET GAME</Text>
      <Card style={styles.selectorCard}>
        <MaterialRipple
          style={styles.selectorRow}
          onPress={() => setGameModalVisible(true)}>
          {selectedGame?.coverUrl ? (
            <Image source={{ uri: selectedGame.coverUrl }} style={styles.gameCover} />
          ) : (
            <View style={styles.gameIconBox}>
              <Ionicons name="game-controller" size={20} color="#00A76F" />
            </View>
          )}
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={[styles.selectorTitle, { color: colors.text }]} numberOfLines={1}>
              {selectedGame.title}
            </Text>
            <Text style={[styles.selectorSubtitle, { color: colors.textSecondary }]}>
              Tap to search & select from game library
            </Text>
          </View>
          <View style={styles.searchActionBtn}>
            <Ionicons name="search" size={13} color="#00A76F" />
            <Text style={styles.searchActionText}>Search</Text>
          </View>
        </MaterialRipple>
      </Card>

      {/* 2. Hardware Profile with Searchable Selectors */}
      <Text style={styles.label}>2. YOUR PC HARDWARE</Text>
      <Card style={styles.card}>
        <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
          GRAPHICS CARD (GPU) *
        </Text>
        <Card style={[styles.hwSelectorCard, { backgroundColor: colors.backgroundElevated, borderColor: colors.border }]}>
          <MaterialRipple
            style={styles.hwSelectorRow}
            onPress={() => setGpuModalVisible(true)}>
            <Ionicons name="speedometer-outline" size={18} color="#00A76F" />
            <Text style={[styles.hwSelectorText, { color: colors.text }]} numberOfLines={1}>
              {gpu}
            </Text>
            <View style={styles.hwSearchBadge}>
              <Text style={styles.hwSearchBadgeText}>Search</Text>
            </View>
          </MaterialRipple>
        </Card>

        <Text style={[styles.fieldLabel, { marginTop: 14, color: colors.textSecondary }]}>
          PROCESSOR (CPU) *
        </Text>
        <Card style={[styles.hwSelectorCard, { backgroundColor: colors.backgroundElevated, borderColor: colors.border }]}>
          <MaterialRipple
            style={styles.hwSelectorRow}
            onPress={() => setCpuModalVisible(true)}>
            <Ionicons name="hardware-chip-outline" size={18} color="#00B8D9" />
            <Text style={[styles.hwSelectorText, { color: colors.text }]} numberOfLines={1}>
              {cpu}
            </Text>
            <View style={styles.hwSearchBadge}>
              <Text style={styles.hwSearchBadgeText}>Search</Text>
            </View>
          </MaterialRipple>
        </Card>

        <Text style={[styles.fieldLabel, { marginTop: 14, color: colors.textSecondary }]}>
          SYSTEM RAM (GB) *
        </Text>
        <TextInput
          style={[
            styles.input,
            { backgroundColor: colors.backgroundElevated, borderColor: colors.border, color: colors.text },
          ]}
          placeholder="e.g. 16, 32, 64"
          placeholderTextColor={colors.textMuted}
          keyboardType="numeric"
          value={ramGb}
          onChangeText={setRamGb}
        />
      </Card>

      {/* 3. Graphics Settings */}
      <Text style={styles.label}>3. GRAPHICS & DISPLAY PRESETS</Text>
      <Card style={styles.card}>
        <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>RESOLUTION</Text>
        <View style={styles.pillsRow}>
          {(['1080p', '1440p', '4K'] as const).map((res) => (
            <MaterialRipple
              key={res}
              style={[
                styles.pillBtn,
                { backgroundColor: colors.backgroundElevated, borderColor: colors.border },
                resolution === res && styles.pillBtnActive,
              ]}
              onPress={() => setResolution(res)}>
              <Text
                style={[
                  styles.pillBtnText,
                  { color: colors.textSecondary },
                  resolution === res && styles.pillBtnTextActive,
                ]}>
                {res}
              </Text>
            </MaterialRipple>
          ))}
        </View>

        <Text style={[styles.fieldLabel, { marginTop: 14, color: colors.textSecondary }]}>
          QUALITY PRESET
        </Text>
        <View style={styles.pillsRow}>
          {(['Low', 'Medium', 'High', 'Ultra'] as const).map((p) => (
            <MaterialRipple
              key={p}
              style={[
                styles.pillBtn,
                { backgroundColor: colors.backgroundElevated, borderColor: colors.border },
                preset === p && styles.pillBtnActive,
              ]}
              onPress={() => setPreset(p)}>
              <Text
                style={[
                  styles.pillBtnText,
                  { color: colors.textSecondary },
                  preset === p && styles.pillBtnTextActive,
                ]}>
                {p}
              </Text>
            </MaterialRipple>
          ))}
        </View>

        <View style={styles.switchRow}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.switchTitle, { color: colors.text }]}>
              DLSS / FSR / XeSS Upscaling Active
            </Text>
            <Text style={[styles.switchDesc, { color: colors.textSecondary }]}>
              Toggle on if dynamic upscaling or frame generation was active
            </Text>
          </View>
          <Switch
            value={dlssEnabled}
            onValueChange={setDlssEnabled}
            trackColor={{ false: colors.border, true: '#00A76F' }}
            thumbColor="#FFFFFF"
          />
        </View>
      </Card>

      {/* 4. Frame Rates */}
      <Text style={styles.label}>4. MEASURED TELEMETRY</Text>
      <Card style={styles.card}>
        <View style={styles.fpsGrid}>
          <View style={styles.fpsCol}>
            <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>AVERAGE FPS *</Text>
            <TextInput
              style={[
                styles.fpsInput,
                { backgroundColor: colors.backgroundElevated, borderColor: colors.border, color: '#00A76F' },
              ]}
              placeholder="e.g. 112"
              placeholderTextColor={colors.textMuted}
              keyboardType="numeric"
              value={avgFps}
              onChangeText={setAvgFps}
            />
          </View>
          <View style={styles.fpsCol}>
            <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>1% LOW FPS *</Text>
            <TextInput
              style={[
                styles.fpsInput,
                { backgroundColor: colors.backgroundElevated, borderColor: colors.border, color: '#FFAB00' },
              ]}
              placeholder="e.g. 84"
              placeholderTextColor={colors.textMuted}
              keyboardType="numeric"
              value={onePercentLowFps}
              onChangeText={setOnePercentLowFps}
            />
          </View>
        </View>
      </Card>

      {/* Submit Button */}
      <MaterialRipple
        style={[styles.submitBtn, isSubmitting && styles.submitBtnDisabled]}
        rippleColor="rgba(255, 255, 255, 0.35)"
        onPress={handleSubmit}
        disabled={isSubmitting}>
        <Ionicons name="speedometer" size={18} color="#FFFFFF" />
        <Text style={styles.submitBtnText}>
          {isSubmitting ? 'SUBMITTING BENCHMARK...' : 'VERIFY & SUBMIT BENCHMARK'}
        </Text>
      </MaterialRipple>

      {/* Search & Select Game Modal */}
      <SearchSelectModal
        visible={gameModalVisible}
        title="Search & Select Game"
        searchPlaceholder="Type game name (e.g. Cyberpunk, PUBG, CS2)..."
        options={gameOptions}
        selectedId={selectedGame.id}
        onSearchAsync={handleSearchGamesAsync}
        onSelect={(opt) => {
          setSelectedGame({
            id: Number(opt.id),
            title: opt.label,
            slug: opt.data?.slug || opt.label.toLowerCase().replace(/\s+/g, '-'),
            coverUrl: opt.coverUrl,
          });
        }}
        onClose={() => setGameModalVisible(false)}
      />

      {/* Search & Select GPU Modal */}
      <SearchSelectModal
        visible={gpuModalVisible}
        title="Search Graphics Card (GPU)"
        searchPlaceholder="Filter GPUs (e.g. RTX 4070, RX 7800 XT)..."
        options={gpuOptions}
        selectedId={gpu}
        onSelect={(opt) => setGpu(opt.label)}
        onClose={() => setGpuModalVisible(false)}
      />

      {/* Search & Select CPU Modal */}
      <SearchSelectModal
        visible={cpuModalVisible}
        title="Search Processor (CPU)"
        searchPlaceholder="Filter CPUs (e.g. Ryzen 7800X3D, i7-14700K)..."
        options={cpuOptions}
        selectedId={cpu}
        onSelect={(opt) => setCpu(opt.label)}
        onClose={() => setCpuModalVisible(false)}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  content: {
    padding: THEME.spacing.lg,
    paddingBottom: 40,
  },
  label: {
    fontSize: 11,
    fontWeight: '800',
    color: '#00A76F',
    letterSpacing: 0.8,
    marginTop: THEME.spacing.md,
    marginBottom: THEME.spacing.sm,
  },
  selectorCard: {
    padding: 0,
    borderRadius: 14,
    overflow: 'hidden',
  },
  selectorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 12,
  },
  gameCover: {
    width: 38,
    height: 48,
    borderRadius: 6,
    backgroundColor: 'rgba(0, 167, 111, 0.1)',
  },
  gameIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: 'rgba(0, 167, 111, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectorTitle: {
    fontSize: 14,
    fontWeight: '800',
  },
  selectorSubtitle: {
    fontSize: 11,
    marginTop: 2,
  },
  searchActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0, 167, 111, 0.14)',
    borderWidth: 1,
    borderColor: '#00A76F',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
  },
  searchActionText: {
    color: '#00A76F',
    fontSize: 11,
    fontWeight: '800',
  },
  card: {
    padding: THEME.spacing.md,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  hwSelectorCard: {
    padding: 0,
    borderRadius: 10,
    borderWidth: 1,
    overflow: 'hidden',
  },
  hwSelectorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 10,
  },
  hwSelectorText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
  },
  hwSearchBadge: {
    backgroundColor: 'rgba(0, 167, 111, 0.14)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  hwSearchBadgeText: {
    color: '#00A76F',
    fontSize: 10,
    fontWeight: '800',
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
  },
  pillsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  pillBtn: {
    flex: 1,
    paddingVertical: 9,
    alignItems: 'center',
    borderRadius: THEME.borderRadius.sm,
    borderWidth: 1,
  },
  pillBtnActive: {
    backgroundColor: 'rgba(0, 167, 111, 0.16)',
    borderColor: '#00A76F',
  },
  pillBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  pillBtnTextActive: {
    color: '#00A76F',
    fontWeight: '800',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(145, 158, 171, 0.2)',
  },
  switchTitle: {
    fontSize: 12.5,
    fontWeight: '800',
  },
  switchDesc: {
    fontSize: 10.5,
    marginTop: 2,
  },
  fpsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  fpsCol: {
    flex: 1,
  },
  fpsInput: {
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 18,
    fontWeight: '900',
    textAlign: 'center',
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#00A76F',
    paddingVertical: 14,
    borderRadius: THEME.borderRadius.md,
    marginTop: 24,
    ...THEME.shadows.card,
  },
  submitBtnDisabled: {
    opacity: 0.5,
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
});
