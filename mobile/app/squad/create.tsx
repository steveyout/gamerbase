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
import { THEME, POPULAR_GAMES, REGIONS } from '../../src/constants/theme';
import { useSquadStore } from '../../src/store/useSquadStore';
import { useAuthStore } from '../../src/store/useAuthStore';
import { useThemeStore } from '../../src/store/useThemeStore';
import { gamesApi } from '../../src/services/apiServices';
import { Card } from '../../src/components/Card';
import { MaterialRipple } from '../../src/components/MaterialRipple';
import { SearchSelectModal, SearchOption } from '../../src/components/SearchSelectModal';
import { Playstyle, VoiceChannelType } from '../../src/types';

export default function CreateSquadScreen() {
  const router = useRouter();
  const { colors } = useThemeStore();
  const createSquadRoom = useSquadStore((s) => s.createSquadRoom);
  const { user, guestGamertag, guestDiscordTag, requireAuth } = useAuthStore();

  const [selectedGame, setSelectedGame] = useState<{ id: number; title: string; slug: string; coverUrl?: string }>({
    id: POPULAR_GAMES[0].id || 1,
    title: POPULAR_GAMES[0].title,
    slug: POPULAR_GAMES[0].slug,
  });
  const [gameModalVisible, setGameModalVisible] = useState(false);
  const [regionModalVisible, setRegionModalVisible] = useState(false);
  const [gameSearchOptions, setGameSearchOptions] = useState<SearchOption[]>([]);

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
    gamesApi.listGames({ page: 1, limit: 25 })
      .then((res) => {
        if (res.games && res.games.length > 0) {
          const list: SearchOption[] = res.games.map((g) => ({
            id: g.id,
            label: g.title,
            sublabel: (g.genres && g.genres.join(', ')) || 'PC Game',
            coverUrl: g.coverUrl,
            badge: g.releaseDate?.slice(0, 4),
            data: g,
          }));
          setGameSearchOptions(list);
        }
      })
      .catch(() => {
        setGameSearchOptions(
          POPULAR_GAMES.map((g) => ({
            id: g.id || g.slug,
            label: g.title,
            sublabel: g.tag,
            data: g,
          }))
        );
      });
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

  const selectedRegionObj = REGIONS.find((r) => r.code === region) || REGIONS[1];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled">
      {/* 1. Searchable Game Selector */}
      <Text style={styles.sectionTitle}>1. CHOOSE GAME</Text>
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

      {/* Lobby Title & In-Game UID */}
      <Text style={styles.sectionTitle}>2. SQUAD TITLE & IN-GAME ID</Text>
      <Card style={styles.inputCard}>
        <TextInput
          style={[styles.textInput, { color: colors.text }]}
          placeholder="e.g. Diamond Rank Push / Late Night Grind"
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

      {/* Region Selector (Searchable Modal) */}
      <Text style={styles.sectionTitle}>4. SERVER REGION</Text>
      <Card style={styles.selectorCard}>
        <MaterialRipple
          style={styles.selectorRow}
          onPress={() => setRegionModalVisible(true)}>
          <View style={[styles.gameIconBox, { backgroundColor: 'rgba(0, 167, 111, 0.16)' }]}>
            <Ionicons name="globe-outline" size={18} color="#00A76F" />
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={[styles.selectorTitle, { color: colors.text }]} numberOfLines={1}>
              {selectedRegionObj.label} ({selectedRegionObj.code})
            </Text>
            <Text style={[styles.selectorSubtitle, { color: colors.textSecondary }]}>
              Selected matchmaking ping zone
            </Text>
          </View>
          <Ionicons name="chevron-down" size={18} color={colors.textMuted} />
        </MaterialRipple>
      </Card>

      {/* Comms Configuration */}
      <Text style={styles.sectionTitle}>5. SQUAD COMMS & VOICE LINK</Text>
      <Card style={styles.inputCard}>
        <View style={styles.toggleRow}>
          <View style={styles.toggleTextCol}>
            <Text style={[styles.toggleTitle, { color: colors.text }]}>Microphone Required</Text>
            <Text style={[styles.toggleDesc, { color: colors.textSecondary }]}>
              Teammates should have active comms
            </Text>
          </View>
          <Switch
            value={micRequired}
            onValueChange={setMicRequired}
            trackColor={{ false: colors.border, true: '#00A76F' }}
            thumbColor="#FFFFFF"
          />
        </View>

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        <View style={styles.voiceTypeRow}>
          {(['DISCORD', 'INGAME', 'NONE'] as VoiceChannelType[]).map((type) => (
            <MaterialRipple
              key={type}
              style={[
                styles.voiceTypeBtn,
                { backgroundColor: colors.backgroundElevated, borderColor: colors.border },
                voiceChannel === type && styles.voiceTypeBtnActive,
              ]}
              onPress={() => setVoiceChannel(type)}>
              <Text
                style={[
                  styles.voiceTypeText,
                  { color: colors.textSecondary },
                  voiceChannel === type && styles.voiceTypeTextActive,
                ]}>
                {type === 'DISCORD' ? 'Discord' : type === 'INGAME' ? 'In-Game' : 'Text Only'}
              </Text>
            </MaterialRipple>
          ))}
        </View>

        {voiceChannel === 'DISCORD' && (
          <TextInput
            style={[styles.textInput, { color: colors.text, marginTop: 8 }]}
            placeholder="Discord Server Invite Link / Voice Channel"
            placeholderTextColor={colors.textMuted}
            value={voiceChannelLink}
            onChangeText={setVoiceChannelLink}
          />
        )}
      </Card>

      {/* Submit Button */}
      <MaterialRipple
        style={[styles.submitBtn, isSubmitting && styles.submitBtnDisabled]}
        rippleColor="rgba(255, 255, 255, 0.35)"
        onPress={handleCreate}
        disabled={isSubmitting}>
        <Ionicons name="rocket" size={18} color="#FFFFFF" />
        <Text style={styles.submitBtnText}>
          {isSubmitting ? 'LAUNCHING LOBBY...' : 'HOST & LAUNCH SQUAD LOBBY'}
        </Text>
      </MaterialRipple>

      {/* Search & Select Game Modal */}
      <SearchSelectModal
        visible={gameModalVisible}
        title="Search & Select Game"
        searchPlaceholder="Type game name (e.g. Apex, CS2, Valorant)..."
        options={gameSearchOptions}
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

      {/* Search & Select Region Modal */}
      <SearchSelectModal
        visible={regionModalVisible}
        title="Select Region"
        searchPlaceholder="Filter regions..."
        options={REGIONS.map((r) => ({
          id: r.code,
          label: `${r.label} (${r.code})`,
          icon: 'globe-outline',
        }))}
        selectedId={region}
        onSelect={(opt) => setRegion(String(opt.id))}
        onClose={() => setRegionModalVisible(false)}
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
  sectionTitle: {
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
  inputCard: {
    padding: THEME.spacing.md,
  },
  textInput: {
    fontSize: 13,
    paddingVertical: 6,
  },
  divider: {
    height: 1,
    marginVertical: 10,
  },
  slotsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  slotBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: THEME.borderRadius.sm,
    borderWidth: 1,
  },
  slotBtnActive: {
    backgroundColor: 'rgba(0, 167, 111, 0.16)',
    borderColor: '#00A76F',
  },
  slotBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  slotBtnTextActive: {
    color: '#00A76F',
    fontWeight: '800',
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  toggleTextCol: {
    flex: 1,
    marginRight: 10,
  },
  toggleTitle: {
    fontSize: 13,
    fontWeight: '800',
  },
  toggleDesc: {
    fontSize: 11,
    marginTop: 2,
  },
  voiceTypeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  voiceTypeBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: THEME.borderRadius.sm,
    borderWidth: 1,
  },
  voiceTypeBtnActive: {
    backgroundColor: 'rgba(0, 167, 111, 0.16)',
    borderColor: '#00A76F',
  },
  voiceTypeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  voiceTypeTextActive: {
    color: '#00A76F',
    fontWeight: '800',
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
