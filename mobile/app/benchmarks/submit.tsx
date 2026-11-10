import React, { useEffect, useState } from 'react';
import {
  Alert,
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
import { benchmarksApi, calculatorsApi, gamesApi } from '../../src/services/apiServices';
import { useAuthStore } from '../../src/store/useAuthStore';
import { useThemeStore } from '../../src/store/useThemeStore';

export default function SubmitBenchmarkScreen() {
  const router = useRouter();
  const { colors } = useThemeStore();
  const { requireAuth } = useAuthStore();

  const [gameOptions, setGameOptions] = useState<Array<{ id: number; title: string; slug: string }>>(POPULAR_GAMES);
  const [selectedGame, setSelectedGame] = useState<{ id: number; title: string; slug: string }>(POPULAR_GAMES[0]);
  const [cpuList, setCpuList] = useState<Array<{ id: number; modelName: string }>>([]);
  const [gpuList, setGpuList] = useState<Array<{ id: number; modelName: string }>>([]);

  const [cpu, setCpu] = useState('AMD Ryzen 7 7800X3D');
  const [gpu, setGpu] = useState('NVIDIA GeForce RTX 4070 Super');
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
          gamesApi.listGames({ page: 1, limit: 15 }),
          calculatorsApi.searchHardware('', 'all'),
        ]);
        if (!mounted) return;
        if (gamesRes.games && gamesRes.games.length > 0) {
          const mapped = gamesRes.games.map((g) => ({
            id: g.id,
            title: g.title,
            slug: g.slug,
          }));
          setGameOptions(mapped);
          setSelectedGame(mapped[0]);
        }
        if (hw.cpus && hw.cpus.length > 0) {
          const mappedCpus = hw.cpus.slice(0, 8).map((c) => ({
            id: c.id,
            modelName: `${c.brand ? c.brand + ' ' : ''}${c.model}`.trim(),
          }));
          setCpuList(mappedCpus);
          setCpu(mappedCpus[0].modelName);
        }
        if (hw.gpus && hw.gpus.length > 0) {
          const mappedGpus = hw.gpus.slice(0, 8).map((g) => ({
            id: g.id,
            modelName: `${g.brand ? g.brand + ' ' : ''}${g.model}`.trim(),
          }));
          setGpuList(mappedGpus);
          setGpu(mappedGpus[0].modelName);
        }
      } catch {
        // Fallback options already populated
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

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
          gameTitle: selectedGame.title,
          cpu,
          gpu,
          ramGb: parseInt(ramGb, 10) || 16,
          resolution,
          preset,
          avgFps: avg,
          onePercentLowFps: low,
          dlssEnabled,
        });

        Alert.alert(
          'Benchmark Recorded! 🎉',
          `Your ${avg} FPS run on ${selectedGame.title} (${gpu}) is now live in the FPS Benchmarks feed.`,
          [{ text: 'View Benchmarks', onPress: () => router.back() }]
        );
      } catch (err: any) {
        Alert.alert(
          'Submission Error',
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
      contentContainerStyle={styles.content}>
      {/* Game Selection */}
      <Text style={styles.label}>1. SELECT GAME</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.gameRow}>
        {gameOptions.map((game) => (
          <MaterialRipple
            key={game.slug}
            style={[
              styles.gamePill,
              { backgroundColor: colors.backgroundCard, borderColor: colors.border },
              selectedGame.slug === game.slug && styles.gamePillActive,
            ]}
            rippleColor="rgba(0, 167, 111, 0.25)"
            onPress={() => setSelectedGame(game)}>
            <Text
              style={[
                styles.gamePillText,
                { color: colors.textSecondary },
                selectedGame.slug === game.slug && styles.gamePillTextActive,
              ]}>
              {game.title}
            </Text>
          </MaterialRipple>
        ))}
      </ScrollView>

      {/* Hardware Profile */}
      <Text style={styles.label}>2. YOUR PC HARDWARE</Text>
      <Card style={styles.card}>
        <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
          GRAPHICS CARD (GPU) *
        </Text>
        <TextInput
          style={[
            styles.input,
            { backgroundColor: colors.backgroundElevated, borderColor: colors.border, color: colors.text },
          ]}
          placeholder="e.g. NVIDIA GeForce RTX 4070 Super"
          placeholderTextColor={colors.textMuted}
          value={gpu}
          onChangeText={setGpu}
        />
        {gpuList.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 6 }}>
            {gpuList.map((item) => (
              <MaterialRipple
                key={item.id}
                style={[
                  styles.hwQuickChip,
                  { backgroundColor: colors.backgroundElevated, borderColor: colors.border },
                  gpu === item.modelName && styles.gamePillActive,
                ]}
                onPress={() => setGpu(item.modelName)}>
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: '700',
                    color: gpu === item.modelName ? '#00E676' : colors.textSecondary,
                  }}>
                  {item.modelName}
                </Text>
              </MaterialRipple>
            ))}
          </ScrollView>
        )}

        <Text style={[styles.fieldLabel, { marginTop: 12, color: colors.textSecondary }]}>
          PROCESSOR (CPU) *
        </Text>
        <TextInput
          style={[
            styles.input,
            { backgroundColor: colors.backgroundElevated, borderColor: colors.border, color: colors.text },
          ]}
          placeholder="e.g. AMD Ryzen 7 7800X3D"
          placeholderTextColor={colors.textMuted}
          value={cpu}
          onChangeText={setCpu}
        />
        {cpuList.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 6 }}>
            {cpuList.map((item) => (
              <MaterialRipple
                key={item.id}
                style={[
                  styles.hwQuickChip,
                  { backgroundColor: colors.backgroundElevated, borderColor: colors.border },
                  cpu === item.modelName && styles.gamePillActive,
                ]}
                onPress={() => setCpu(item.modelName)}>
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: '700',
                    color: cpu === item.modelName ? '#00E676' : colors.textSecondary,
                  }}>
                  {item.modelName}
                </Text>
              </MaterialRipple>
            ))}
          </ScrollView>
        )}

        <Text style={[styles.fieldLabel, { marginTop: 12, color: colors.textSecondary }]}>
          RAM CAPACITY (GB)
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

      {/* Resolution & Preset */}
      <Text style={styles.label}>3. GRAPHICS SETTINGS</Text>
      <View style={styles.buttonGroup}>
        {(['1080p', '1440p', '4K'] as const).map((res) => (
          <MaterialRipple
            key={res}
            style={[
              styles.groupBtn,
              { backgroundColor: colors.backgroundCard, borderColor: colors.border },
              resolution === res && styles.groupBtnActive,
            ]}
            rippleColor="rgba(0, 167, 111, 0.25)"
            onPress={() => setResolution(res)}>
            <Text
              style={[
                styles.groupBtnText,
                { color: colors.textSecondary },
                resolution === res && styles.groupBtnTextActive,
              ]}>
              {res}
            </Text>
          </MaterialRipple>
        ))}
      </View>

      <View style={[styles.buttonGroup, { marginTop: 8 }]}>
        {(['Low', 'Medium', 'High', 'Ultra'] as const).map((p) => (
          <MaterialRipple
            key={p}
            style={[
              styles.groupBtn,
              { backgroundColor: colors.backgroundCard, borderColor: colors.border },
              preset === p && styles.groupBtnActive,
            ]}
            rippleColor="rgba(0, 167, 111, 0.25)"
            onPress={() => setPreset(p)}>
            <Text
              style={[
                styles.groupBtnText,
                { color: colors.textSecondary },
                preset === p && styles.groupBtnTextActive,
              ]}>
              {p}
            </Text>
          </MaterialRipple>
        ))}
      </View>

      {/* FPS Measurements */}
      <Text style={styles.label}>4. RECORDED FPS</Text>
      <View style={styles.fpsGrid}>
        <View style={styles.fpsCol}>
          <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>AVERAGE FPS *</Text>
          <TextInput
            style={[styles.fpsInput, { backgroundColor: colors.backgroundCard }]}
            placeholder="e.g. 142"
            placeholderTextColor={colors.textMuted}
            keyboardType="numeric"
            value={avgFps}
            onChangeText={setAvgFps}
          />
        </View>

        <View style={styles.fpsCol}>
          <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>1% LOW FPS *</Text>
          <TextInput
            style={[styles.fpsInput, { backgroundColor: colors.backgroundCard }]}
            placeholder="e.g. 98"
            placeholderTextColor={colors.textMuted}
            keyboardType="numeric"
            value={onePercentLowFps}
            onChangeText={setOnePercentLowFps}
          />
        </View>
      </View>

      {/* Upscaling Toggle */}
      <Card style={[styles.card, { marginTop: 12 }]}>
        <View style={styles.toggleRow}>
          <View>
            <Text style={[styles.toggleTitle, { color: colors.text }]}>
              DLSS / FSR / XeSS Enabled
            </Text>
            <Text style={[styles.toggleSub, { color: colors.textMuted }]}>
              Was upscaling or frame generation active?
            </Text>
          </View>
          <Switch
            value={dlssEnabled}
            onValueChange={setDlssEnabled}
            trackColor={{ false: colors.border, true: THEME.colors.primary }}
            thumbColor="#FFFFFF"
          />
        </View>
      </Card>

      {/* Submit Button */}
      <MaterialRipple
        style={[styles.submitBtn, isSubmitting && styles.submitBtnDisabled]}
        rippleColor="rgba(255, 255, 255, 0.35)"
        onPress={handleSubmit}
        disabled={isSubmitting}>
        <Ionicons name="cloud-upload" size={18} color="#FFFFFF" />
        <Text style={styles.submitBtnText}>
          {isSubmitting ? 'SAVING BENCHMARK...' : 'SUBMIT FPS BENCHMARK'}
        </Text>
      </MaterialRipple>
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
    color: THEME.colors.primaryLight,
    letterSpacing: 0.8,
    marginTop: THEME.spacing.md,
    marginBottom: THEME.spacing.sm,
  },
  gameRow: {
    flexDirection: 'row',
  },
  gamePill: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: THEME.borderRadius.full,
    marginRight: 8,
  },
  gamePillActive: {
    backgroundColor: 'rgba(0, 230, 118, 0.16)',
    borderColor: '#00E676',
  },
  gamePillText: {
    fontSize: 12,
    fontWeight: '600',
  },
  gamePillTextActive: {
    color: '#00E676',
    fontWeight: '800',
  },
  hwQuickChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    marginRight: 6,
  },
  card: {
    padding: THEME.spacing.md,
  },
  fieldLabel: {
    fontSize: 10,
    fontWeight: '800',
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  input: {
    borderWidth: 1,
    borderRadius: THEME.borderRadius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    fontWeight: '600',
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 8,
  },
  groupBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: THEME.borderRadius.md,
    alignItems: 'center',
    borderWidth: 1,
  },
  groupBtnActive: {
    backgroundColor: 'rgba(0, 230, 118, 0.16)',
    borderColor: '#00E676',
  },
  groupBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  groupBtnTextActive: {
    color: '#00E676',
    fontWeight: '800',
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
    borderColor: '#00E676',
    borderRadius: THEME.borderRadius.md,
    paddingHorizontal: 12,
    paddingVertical: 12,
    color: '#00E676',
    fontSize: 18,
    fontWeight: '900',
    textAlign: 'center',
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  toggleTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  toggleSub: {
    fontSize: 11,
    marginTop: 2,
  },
  submitBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: THEME.colors.primary,
    borderRadius: THEME.borderRadius.md,
    paddingVertical: 16,
    marginTop: THEME.spacing.xl,
    gap: 8,
  },
  submitBtnDisabled: {
    opacity: 0.5,
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
});
