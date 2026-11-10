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
import { THEME, POPULAR_GAMES, REGIONS } from '../../src/constants/theme';
import { useSquadStore } from '../../src/store/useSquadStore';
import { useAuthStore } from '../../src/store/useAuthStore';
import { useThemeStore } from '../../src/store/useThemeStore';
import { gamesApi } from '../../src/services/apiServices';
import { Card } from '../../src/components/Card';
import { MaterialRipple } from '../../src/components/MaterialRipple';
import { Playstyle, VoiceChannelType } from '../../src/types';

export default function CreateSquadScreen() {
  const router = useRouter();
  const { colors } = useThemeStore();
  const createSquadRoom = useSquadStore((s) => s.createSquadRoom);
  const { user, guestGamertag, guestDiscordTag, requireAuth } = useAuthStore();

  const [gameOptions, setGameOptions] = useState<Array<{ id: number; title: string; slug: string; tag: string }>>(POPULAR_GAMES);
  const [selectedGame, setSelectedGame] = useState<{ id: number; title: string; slug: string; tag: string }>(POPULAR_GAMES[0]);
  const [title, setTitle] = useState('');
  const [inGameUid, setInGameUid] = useState('');
  const [region, setRegion] = useState(REGIONS[1].code);
  const [maxSlots, setMaxSlots] = useState(4);
  const [micRequired, setMicRequired] = useState(true);
  const [playstyle] = useState<Playstyle>('COMPETITIVE');
  const [voiceChannel, setVoiceChannel] = useState<VoiceChannelType>('DISCORD');
  const [voiceChannelLink, setVoiceChannelLink] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await gamesApi.listGames({ page: 1, limit: 15 });
        if (mounted && res.games && res.games.length > 0) {
          const list = res.games.map((g) => ({
            id: g.id,
            title: g.title,
            slug: g.slug,
            tag: (g.genres && g.genres[0]) || 'Multiplayer',
          }));
          setGameOptions(list);
          setSelectedGame(list[0]);
        }
      } catch {}
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const handleCreate = () => {
    if (!title.trim()) {
      Alert.alert('Required Field', 'Please enter a title or objective for your squad lobby.');
      return;
    }

    requireAuth('Sign in to host and publish a squad lobby.', async () => {
      try {
        setIsSubmitting(true);
        const currentUser = useAuthStore.getState().user;
        const hostName = currentUser?.username || user?.username || guestGamertag || 'SquadLeader';

        const newRoom = await createSquadRoom({
          title: title.trim(),
          gameTitle: selectedGame.title,
          gameSlug: selectedGame.slug,
          region,
          language: 'English',
          micRequired,
          maxSlots,
          playstyle,
          voiceChannel,
          voiceChannelLink: voiceChannelLink.trim() || undefined,
          hostInGameId: inGameUid.trim() || `${hostName}#${Math.floor(1000 + Math.random() * 9000)}`,
          hostDiscordTag: guestDiscordTag || `${hostName}#0001`,
        });

        Alert.alert('Squad Lobby Live! 🚀', 'Your squad room is now open for teammates to join.', [
          {
            text: 'Enter Room',
            onPress: () => router.replace(`/squad/${newRoom.id}`),
          },
        ]);
      } catch (e: any) {
        Alert.alert(
          'Could Not Create Lobby',
          e?.response?.data?.message || e?.message || 'Unable to create squad lobby right now.'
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
      {/* Game Selector */}
      <Text style={styles.sectionTitle}>1. SELECT GAME</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.gameCarousel}>
        {gameOptions.map((game) => (
          <MaterialRipple
            key={game.slug}
            style={[
              styles.gameCard,
              { backgroundColor: colors.backgroundCard, borderColor: colors.border },
              selectedGame.slug === game.slug && styles.gameCardSelected,
            ]}
            rippleColor="rgba(0, 167, 111, 0.25)"
            onPress={() => setSelectedGame(game)}>
            <Ionicons
              name="game-controller"
              size={20}
              color={selectedGame.slug === game.slug ? '#00E676' : colors.textMuted}
            />
            <Text
              style={[
                styles.gameCardText,
                { color: colors.textSecondary },
                selectedGame.slug === game.slug && styles.gameCardTextSelected,
              ]}>
              {game.title}
            </Text>
          </MaterialRipple>
        ))}
      </ScrollView>

      {/* Lobby Title & In-Game UID */}
      <Text style={styles.sectionTitle}>2. SQUAD TITLE & IN-GAME ID</Text>
      <Card style={styles.inputCard}>
        <TextInput
          style={[styles.textInput, { color: colors.text }]}
          placeholder="e.g. Diamond Rank Push / Late Night Grind / Mic Required"
          placeholderTextColor={colors.textMuted}
          value={title}
          onChangeText={setTitle}
        />
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <TextInput
          style={[styles.textInput, { color: colors.text }]}
          placeholder="In-Game UID / Riot ID / Steam Friend Code (for 1-tap copy)"
          placeholderTextColor={colors.textMuted}
          value={inGameUid}
          onChangeText={setInGameUid}
        />
      </Card>

      {/* Capacity */}
      <Text style={styles.sectionTitle}>3. SQUAD SIZE</Text>
      <View style={styles.slotsRow}>
        {[2, 3, 4, 5, 6].map((count) => (
          <MaterialRipple
            key={count}
            style={[
              styles.slotBtn,
              { backgroundColor: colors.backgroundCard, borderColor: colors.border },
              maxSlots === count && styles.slotBtnActive,
            ]}
            rippleColor="rgba(0, 167, 111, 0.25)"
            onPress={() => setMaxSlots(count)}>
            <Text
              style={[
                styles.slotBtnText,
                { color: colors.textSecondary },
                maxSlots === count && styles.slotBtnTextActive,
              ]}>
              {count} Slots
            </Text>
          </MaterialRipple>
        ))}
      </View>

      {/* Region Grid */}
      <Text style={styles.sectionTitle}>4. SERVER REGION</Text>
      <View style={styles.regionsGrid}>
        {REGIONS.filter((r) => r.code !== 'GLOBAL').map((r) => (
          <MaterialRipple
            key={r.code}
            style={[
              styles.regionCard,
              { backgroundColor: colors.backgroundCard, borderColor: colors.border },
              region === r.code && styles.regionCardActive,
            ]}
            rippleColor="rgba(0, 167, 111, 0.25)"
            onPress={() => setRegion(r.code)}>
            <Text style={styles.regionFlag}>{r.flag}</Text>
            <Text style={[styles.regionLabel, { color: colors.text }]}>{r.label}</Text>
          </MaterialRipple>
        ))}
      </View>

      {/* Voice & Communication */}
      <Text style={styles.sectionTitle}>5. VOICE CHAT & PLAYSTYLE</Text>
      <Card style={styles.commsCard}>
        <View style={styles.toggleRow}>
          <View>
            <Text style={[styles.toggleLabel, { color: colors.text }]}>Voice Mic Required</Text>
            <Text style={[styles.toggleSub, { color: colors.textMuted }]}>
              Only allow teammates with working microphones
            </Text>
          </View>
          <Switch
            value={micRequired}
            onValueChange={setMicRequired}
            trackColor={{ false: colors.border, true: THEME.colors.primary }}
            thumbColor="#FFFFFF"
          />
        </View>

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        <Text style={[styles.fieldSubLabel, { color: colors.textMuted }]}>
          VOICE CHAT PLATFORM
        </Text>
        <View style={styles.voiceChannelRow}>
          {(['DISCORD', 'INGAME', 'NONE'] as VoiceChannelType[]).map((vc) => (
            <MaterialRipple
              key={vc}
              style={[
                styles.vcPill,
                { backgroundColor: colors.backgroundElevated, borderColor: colors.border },
                voiceChannel === vc && styles.vcPillActive,
              ]}
              rippleColor="rgba(0, 167, 111, 0.25)"
              onPress={() => setVoiceChannel(vc)}>
              <Text
                style={[
                  styles.vcPillText,
                  { color: colors.textSecondary },
                  voiceChannel === vc && styles.vcPillTextActive,
                ]}>
                {vc}
              </Text>
            </MaterialRipple>
          ))}
        </View>

        {voiceChannel === 'DISCORD' ? (
          <TextInput
            style={[styles.textInput, { marginTop: 10, color: colors.text }]}
            placeholder="Discord Server / Channel Invite URL (optional)"
            placeholderTextColor={colors.textMuted}
            value={voiceChannelLink}
            onChangeText={setVoiceChannelLink}
            autoCapitalize="none"
          />
        ) : null}
      </Card>

      {/* Submit Button */}
      <MaterialRipple
        style={[styles.submitBtn, isSubmitting && styles.submitBtnDisabled]}
        rippleColor="rgba(255, 255, 255, 0.35)"
        onPress={handleCreate}
        disabled={isSubmitting}>
        <Text style={styles.submitBtnText}>
          {isSubmitting ? 'CREATING LOBBY...' : 'CREATE SQUAD LOBBY 🚀'}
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
  sectionTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#00E676',
    letterSpacing: 0.8,
    marginTop: THEME.spacing.md,
    marginBottom: THEME.spacing.sm,
  },
  gameCarousel: {
    flexDirection: 'row',
  },
  gameCard: {
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: THEME.borderRadius.md,
    alignItems: 'center',
    gap: 6,
    marginRight: 10,
  },
  gameCardSelected: {
    backgroundColor: 'rgba(0, 230, 118, 0.16)',
    borderColor: '#00E676',
  },
  gameCardText: {
    fontSize: 12,
    fontWeight: '600',
  },
  gameCardTextSelected: {
    color: '#00E676',
    fontWeight: '800',
  },
  inputCard: {
    padding: 12,
  },
  textInput: {
    fontSize: 13,
    fontWeight: '600',
  },
  slotsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  slotBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: THEME.borderRadius.md,
    alignItems: 'center',
    borderWidth: 1,
  },
  slotBtnActive: {
    backgroundColor: 'rgba(0, 230, 118, 0.16)',
    borderColor: '#00E676',
  },
  slotBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  slotBtnTextActive: {
    color: '#00E676',
    fontWeight: '800',
  },
  regionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  regionCard: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: THEME.borderRadius.md,
    gap: 8,
    borderWidth: 1,
  },
  regionCardActive: {
    backgroundColor: 'rgba(0, 230, 118, 0.16)',
    borderColor: '#00E676',
  },
  regionFlag: {
    fontSize: 18,
  },
  regionLabel: {
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  commsCard: {
    padding: THEME.spacing.md,
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  toggleLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
  toggleSub: {
    fontSize: 11,
    marginTop: 2,
  },
  divider: {
    height: 1,
    marginVertical: THEME.spacing.md,
  },
  fieldSubLabel: {
    fontSize: 11,
    fontWeight: '800',
    marginBottom: 8,
  },
  voiceChannelRow: {
    flexDirection: 'row',
    gap: 8,
  },
  vcPill: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: THEME.borderRadius.md,
    borderWidth: 1,
  },
  vcPillActive: {
    backgroundColor: 'rgba(0, 230, 118, 0.16)',
    borderColor: '#00E676',
  },
  vcPillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  vcPillTextActive: {
    color: '#00E676',
    fontWeight: '800',
  },
  submitBtn: {
    backgroundColor: THEME.colors.primary,
    borderRadius: THEME.borderRadius.md,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: THEME.spacing.xl,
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
