import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { THEME, POPULAR_GAMES, REGIONS } from '../../src/constants/theme';
import { useSquadStore } from '../../src/store/useSquadStore';
import { useAuthStore } from '../../src/store/useAuthStore';
import { useThemeStore } from '../../src/store/useThemeStore';
import { PlaymateProfileItem, squadsApi } from '../../src/services/apiServices';
import { Card } from '../../src/components/Card';
import { Badge } from '../../src/components/Badge';
import { MaterialRipple } from '../../src/components/MaterialRipple';
import { PlaymateRingSkeleton, SquadCardSkeleton } from '../../src/components/Skeleton';
import { SquadRoom } from '../../src/types';

export default function SquadFinderScreen() {
  const router = useRouter();
  const { colors } = useThemeStore();
  const { user, guestGamertag, guestDiscordTag, requireAuth } = useAuthStore();
  const {
    rooms,
    playmates,
    fetchRooms,
    fetchPlaymates,
    isLoadingRooms,
    filterGame,
    setFilterGame,
    filterRegion,
    setFilterRegion,
    filterMicOnly,
    setFilterMicOnly,
  } = useSquadStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPlaymate, setSelectedPlaymate] = useState<PlaymateProfileItem | null>(null);

  // LFG Playmate Registration Modal State
  const [lfgModalVisible, setLfgModalVisible] = useState(false);
  const [lfgDisplayName, setLfgDisplayName] = useState('');
  const [lfgGame, setLfgGame] = useState(POPULAR_GAMES[0].title);
  const [lfgUid, setLfgUid] = useState('');
  const [lfgDiscord, setLfgDiscord] = useState('');
  const [lfgCountry, setLfgCountry] = useState('United States');
  const [lfgBio, setLfgBio] = useState('');
  const [lfgMicPreferred, setLfgMicPreferred] = useState(true);
  const [isSavingLfg, setIsSavingLfg] = useState(false);

  useEffect(() => {
    fetchRooms();
    fetchPlaymates();
  }, [fetchRooms, fetchPlaymates]);

  useEffect(() => {
    setLfgDisplayName(user?.username || guestGamertag || '');
    setLfgDiscord(guestDiscordTag || '');
  }, [user, guestGamertag, guestDiscordTag]);

  const filteredRooms = rooms.filter((room) => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return (
      room.title.toLowerCase().includes(query) ||
      room.gameTitle.toLowerCase().includes(query) ||
      room.hostUsername.toLowerCase().includes(query)
    );
  });

  // Combine live playmates from DB with active room hosts so the story rings bar is always rich
  const activePlaymatesList: PlaymateProfileItem[] = [
    ...playmates,
    ...rooms
      .filter((r) => !playmates.some((p) => p.displayName === r.hostUsername))
      .map((r, i) => ({
        id: 1000 + i,
        userId: r.hostId,
        displayName: r.hostUsername,
        avatarUrl: r.hostAvatarUrl,
        country: r.region,
        countryCode: r.region,
        language: r.language,
        bio: `Hosting ${r.gameTitle}: "${r.title}"`,
        pubgId: r.voiceChannelLink || `${r.hostUsername}#001`,
        discordTag: `@${r.hostUsername.toLowerCase()}`,
        favoriteGames: [r.gameTitle],
        playstyle: r.playstyle,
        micPreferred: r.micRequired,
        isLookingForSquad: true,
        karma: 650 + i * 120,
      })),
  ];

  const handleCopyTag = async (label: string, value: string) => {
    await Clipboard.setStringAsync(value);
    Alert.alert('Copied to Clipboard', `${label} (${value}) copied!`);
  };

  const handleHostSquadPress = () => {
    requireAuth('Sign in to host a new squad room.', () => {
      router.push('/squad/create');
    });
  };

  const handleOpenLfgModal = () => {
    requireAuth('Sign in to list your profile in Active Playmates.', () => {
      setLfgDisplayName(useAuthStore.getState().user?.username || guestGamertag || '');
      setLfgModalVisible(true);
    });
  };

  const handleSaveLfgProfile = async () => {
    if (!lfgDisplayName.trim()) {
      Alert.alert('Display Name Required', 'Please enter your gamer display name.');
      return;
    }
    try {
      setIsSavingLfg(true);
      await squadsApi.savePlaymateProfile({
        displayName: lfgDisplayName.trim(),
        country: lfgCountry.trim() || 'Global',
        countryCode: 'US',
        language: 'English',
        bio: lfgBio.trim() || `Looking for a squad in ${lfgGame}!`,
        pubgId: lfgUid.trim() || `${lfgDisplayName.trim()}#001`,
        discordTag: lfgDiscord.trim() || `@${lfgDisplayName.trim().toLowerCase()}`,
        favoriteGames: [lfgGame],
        playstyle: 'COMPETITIVE',
        micPreferred: lfgMicPreferred,
        isLookingForSquad: true,
      });
      await fetchPlaymates();
      setLfgModalVisible(false);
      Alert.alert('Profile Listed! 🎮', 'You are now visible in the Active Playmates bar.');
    } catch (e: any) {
      Alert.alert(
        'Could Not Save Profile',
        e?.response?.data?.message || e?.message || 'Please check your connection and try again.'
      );
    } finally {
      setIsSavingLfg(false);
    }
  };

  const renderRoomItem = ({ item }: { item: SquadRoom }) => {
    const filledCount = item.slots.filter((s) => s.isFilled).length;
    const isFull = filledCount >= item.maxSlots;

    return (
      <MaterialRipple
        style={styles.roomRipple}
        rippleColor="rgba(0, 167, 111, 0.22)"
        onPress={() => router.push(`/squad/${item.id}`)}
      >
        <Card
          style={styles.roomCard}
          elevated
          highlight={filledCount === item.maxSlots - 1}
          gradient={filledCount === item.maxSlots - 1}
        >
          {/* Header */}
          <View style={styles.cardHeader}>
            <View style={styles.gameInfo}>
              <View style={styles.gameBadgeRow}>
                <View style={styles.livePulseDot} />
                <Text style={[styles.gameTitle, { color: colors.primaryLight }]}>
                  {item.gameTitle}
                </Text>
              </View>
              <Text style={[styles.roomTitle, { color: colors.text }]} numberOfLines={1}>
                {item.title}
              </Text>
            </View>

            {/* Capacity Badge */}
            <Badge
              label={`${filledCount}/${item.maxSlots} SLOTS`}
              variant={isFull ? 'crimson' : filledCount === item.maxSlots - 1 ? 'amber' : 'green'}
              icon="👥"
            />
          </View>

          {/* Slot Dots Visualizer */}
          <View style={styles.slotsBar}>
            {item.slots.map((slot, index) => (
              <View
                key={index}
                style={[
                  styles.slotDot,
                  slot.isFilled
                    ? styles.slotDotFilled
                    : [
                        styles.slotDotEmpty,
                        {
                          backgroundColor: colors.backgroundSubtle,
                          borderColor: colors.border,
                        },
                      ],
                  slot.role === 'LEADER' ? styles.slotDotLeader : null,
                ]}
              >
                <Text
                  style={[
                    styles.slotDotNumber,
                    { color: colors.textSecondary },
                    slot.isFilled && styles.slotDotNumberFilled,
                  ]}
                  numberOfLines={1}
                >
                  {slot.role === 'LEADER'
                    ? '👑'
                    : slot.isFilled
                      ? (slot.gamerTag || 'P').slice(0, 2).toUpperCase()
                      : index + 1}
                </Text>
              </View>
            ))}

            <View style={{ marginLeft: 'auto', justifyContent: 'center' }}>
              <View style={styles.joinLobbyPill}>
                <Text style={styles.joinLobbyPillText}>
                  {isFull ? 'VIEW ROOM' : 'JOIN SLOT'}
                </Text>
                <Ionicons name="arrow-forward" size={12} color="#FFFFFF" />
              </View>
            </View>
          </View>

          {/* Footer Metadata */}
          <View style={[styles.cardFooter, { borderTopColor: colors.border }]}>
            <View style={styles.tagsRow}>
              <Badge
                label={REGIONS.find((r) => r.code === item.region)?.flag || '🌐'}
                variant="muted"
              />
              <Badge label={item.playstyle.replace('_', ' ')} variant="green" />
              {item.micRequired && (
                <Badge label="MIC REQ" variant="purple" icon="🎙️" />
              )}
              {item.voiceChannel === 'DISCORD' && (
                <Badge label="DISCORD" variant="purple" />
              )}
            </View>

            <View style={styles.hostInfo}>
              <Text style={[styles.hostText, { color: colors.textMuted }]}>Host: </Text>
              <Text style={[styles.hostUsername, { color: colors.textSecondary }]}>
                {item.hostUsername}
              </Text>
            </View>
          </View>
        </Card>
      </MaterialRipple>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Search & Host Action Bar */}
      <View style={styles.topBar}>
        <View
          style={[
            styles.searchContainer,
            {
              backgroundColor: colors.backgroundCard,
              borderColor: colors.border,
            },
          ]}
        >
          <Ionicons name="search" size={18} color={colors.textMuted} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Search active squads, games, or hosts..."
            placeholderTextColor={colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery ? (
            <MaterialRipple
              borderless
              style={{ padding: 4 }}
              onPress={() => setSearchQuery('')}
            >
              <Ionicons name="close-circle" size={16} color={colors.textMuted} />
            </MaterialRipple>
          ) : null}
        </View>

        {/* Material Gradient Host Button with Native Ripple */}
        <View style={styles.hostBtnWrapper}>
          <MaterialRipple
            rippleColor="rgba(255, 255, 255, 0.3)"
            style={{ borderRadius: THEME.borderRadius.md }}
            onPress={handleHostSquadPress}
          >
            <LinearGradient
              colors={['#00A76F', '#007867']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.hostBtn}
            >
              <Ionicons name="add-circle" size={18} color="#FFFFFF" />
              <Text style={styles.hostBtnText}>Host</Text>
            </LinearGradient>
          </MaterialRipple>
        </View>
      </View>

      {/* Active Playmates Live Story Rings */}
      <View style={[styles.playmatesSection, { borderBottomColor: colors.border }]}>
        <View style={styles.playmatesHeaderRow}>
          <Text style={[styles.playmatesSectionTitle, { color: colors.textSecondary }]}>
            ACTIVE PLAYMATES
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <MaterialRipple
              style={styles.joinLfgPill}
              onPress={handleOpenLfgModal}
            >
              <Ionicons name="person-add" size={11} color="#00A76F" />
              <Text style={styles.joinLfgPillText}>+ List My ID</Text>
            </MaterialRipple>

            <View style={styles.onlineCountPill}>
              <View style={styles.livePulseDot} />
              <Text style={styles.onlineCountText}>
                {activePlaymatesList.length} Online
              </Text>
            </View>
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.playmatesScroll}
        >
          {/* You / Host Ring */}
          <MaterialRipple
            style={styles.playmateItem}
            onPress={handleHostSquadPress}
          >
            <LinearGradient
              colors={['#5BE49B', '#00A76F', '#007867']}
              style={styles.storyRing}
            >
              <View
                style={[
                  styles.storyInner,
                  { backgroundColor: colors.backgroundCard },
                ]}
              >
                <Ionicons name="add" size={24} color="#00A76F" />
              </View>
            </LinearGradient>
            <Text
              style={[styles.playmateName, { color: colors.text }]}
              numberOfLines={1}
            >
              Host Squad
            </Text>
            <Text style={styles.playmateGameTag} numberOfLines={1}>
              + Create
            </Text>
          </MaterialRipple>

          {/* Skeleton Rings while loading */}
          {isLoadingRooms && activePlaymatesList.length === 0 ? (
            <>
              <PlaymateRingSkeleton />
              <PlaymateRingSkeleton />
              <PlaymateRingSkeleton />
              <PlaymateRingSkeleton />
              <PlaymateRingSkeleton />
            </>
          ) : (
            activePlaymatesList.map((pm) => (
              <MaterialRipple
                key={pm.id}
                style={styles.playmateItem}
                onPress={() => setSelectedPlaymate(pm)}
              >
                <LinearGradient
                  colors={['#00A76F', '#00A76F', '#004B50']}
                  style={styles.storyRing}
                >
                  <View
                    style={[
                      styles.storyInner,
                      { backgroundColor: colors.backgroundCard },
                    ]}
                  >
                    {pm.avatarUrl ? (
                      <Image source={{ uri: pm.avatarUrl }} style={styles.storyAvatarImg} />
                    ) : (
                      <Text style={[styles.storyInitial, { color: colors.primaryLight }]}>
                        {pm.displayName.slice(0, 2).toUpperCase()}
                      </Text>
                    )}
                  </View>
                  <View
                    style={[
                      styles.storyOnlineDot,
                      { borderColor: colors.background },
                    ]}
                  />
                </LinearGradient>
                <Text
                  style={[styles.playmateName, { color: colors.text }]}
                  numberOfLines={1}
                >
                  {pm.displayName}
                </Text>
                <Text style={styles.playmateGameTag} numberOfLines={1}>
                  {(pm.favoriteGames?.[0] || 'PUBG').split(':')[0]}
                </Text>
              </MaterialRipple>
            ))
          )}
        </ScrollView>
      </View>

      {/* Game Filter Carousel */}
      <View style={styles.filtersWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterChipsContainer}
        >
          <MaterialRipple
            rippleColor="rgba(0, 167, 111, 0.2)"
            style={[
              styles.filterChip,
              {
                backgroundColor: colors.backgroundCard,
                borderColor: colors.border,
              },
              filterGame === 'ALL' && styles.filterChipActive,
            ]}
            onPress={() => setFilterGame('ALL')}
          >
            <Text
              style={[
                styles.filterChipText,
                { color: colors.textSecondary },
                filterGame === 'ALL' && styles.filterChipTextActive,
              ]}
            >
              🔥 All Games
            </Text>
          </MaterialRipple>

          {POPULAR_GAMES.map((game) => (
            <MaterialRipple
              key={game.slug}
              rippleColor="rgba(0, 167, 111, 0.2)"
              style={[
                styles.filterChip,
                {
                  backgroundColor: colors.backgroundCard,
                  borderColor: colors.border,
                },
                filterGame === game.title && styles.filterChipActive,
              ]}
              onPress={() => setFilterGame(game.title)}
            >
              <Text
                style={[
                  styles.filterChipText,
                  { color: colors.textSecondary },
                  filterGame === game.title && styles.filterChipTextActive,
                ]}
              >
                {game.title}
              </Text>
            </MaterialRipple>
          ))}
        </ScrollView>
      </View>

      {/* Region & Mic Filter Toggles */}
      <View style={[styles.secondaryFilterBar, { borderBottomColor: colors.border }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {REGIONS.map((region) => (
            <MaterialRipple
              key={region.code}
              rippleColor="rgba(142, 51, 255, 0.2)"
              style={[
                styles.regionChip,
                {
                  backgroundColor: colors.backgroundCard,
                  borderColor: colors.border,
                },
                filterRegion === region.code && styles.regionChipActive,
              ]}
              onPress={() => setFilterRegion(region.code)}
            >
              <Text style={[styles.regionChipText, { color: colors.textSecondary }]}>
                {region.flag} {region.code}
              </Text>
            </MaterialRipple>
          ))}

          <MaterialRipple
            rippleColor="rgba(0, 167, 111, 0.2)"
            style={[
              styles.micToggle,
              {
                backgroundColor: colors.backgroundCard,
                borderColor: colors.border,
              },
              filterMicOnly && styles.micToggleActive,
            ]}
            onPress={() => setFilterMicOnly(!filterMicOnly)}
          >
            <Ionicons
              name={filterMicOnly ? 'mic' : 'mic-off'}
              size={14}
              color={filterMicOnly ? '#00A76F' : colors.textMuted}
            />
            <Text
              style={[
                styles.micToggleText,
                { color: colors.textMuted },
                filterMicOnly && styles.micToggleTextActive,
              ]}
            >
              Mic Only
            </Text>
          </MaterialRipple>
        </ScrollView>
      </View>

      {/* Squad Rooms List with Skeleton Lazy Loading */}
      {isLoadingRooms && rooms.length === 0 ? (
        <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
          <SquadCardSkeleton />
          <SquadCardSkeleton />
          <SquadCardSkeleton />
          <SquadCardSkeleton />
        </ScrollView>
      ) : (
        <FlatList
          data={filteredRooms}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderRoomItem}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={isLoadingRooms}
              onRefresh={() => {
                fetchRooms();
                fetchPlaymates();
              }}
              tintColor={THEME.colors.primary}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons
                name="game-controller-outline"
                size={48}
                color={colors.textMuted}
              />
              <Text style={[styles.emptyTitle, { color: colors.text }]}>
                No Squad Lobbies Found
              </Text>
              <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
                Be the first to rally squadmates for this category!
              </Text>
              <View style={styles.emptyActionBtnWrapper}>
                <MaterialRipple
                  rippleColor="rgba(255, 255, 255, 0.3)"
                  style={{ borderRadius: THEME.borderRadius.md }}
                  onPress={handleHostSquadPress}
                >
                  <LinearGradient
                    colors={['#00A76F', '#007867']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.emptyActionBtn}
                  >
                    <Text style={styles.emptyActionBtnText}>Create a Lobby</Text>
                  </LinearGradient>
                </MaterialRipple>
              </View>
            </View>
          }
        />
      )}

      {/* Playmate Inspector Modal */}
      <Modal
        visible={!!selectedPlaymate}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedPlaymate(null)}
      >
        <TouchableWithoutFeedback onPress={() => setSelectedPlaymate(null)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View
                style={[
                  styles.playmateModalCard,
                  {
                    backgroundColor: colors.backgroundCard,
                    borderColor: colors.borderHighlight,
                  },
                ]}
              >
                {selectedPlaymate && (
                  <>
                    <View style={styles.playmateModalHeader}>
                      <LinearGradient
                        colors={['#00A76F', '#007867']}
                        style={styles.playmateModalAvatar}
                      >
                        <Text style={styles.playmateModalAvatarText}>
                          {selectedPlaymate.displayName.slice(0, 2).toUpperCase()}
                        </Text>
                      </LinearGradient>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.playmateModalName, { color: colors.text }]}>
                          {selectedPlaymate.displayName}
                        </Text>
                        <Text style={{ color: '#00A76F', fontSize: 12, fontWeight: '700' }}>
                          ⚡ {selectedPlaymate.karma} Karma • {selectedPlaymate.country}
                        </Text>
                      </View>
                      <MaterialRipple
                        borderless
                        onPress={() => setSelectedPlaymate(null)}
                        style={{ padding: 6 }}
                      >
                        <Ionicons name="close" size={22} color={colors.textSecondary} />
                      </MaterialRipple>
                    </View>

                    <Text
                      style={[
                        styles.playmateModalBio,
                        { color: colors.textSecondary },
                      ]}
                    >
                      {selectedPlaymate.bio}
                    </Text>

                    {/* Copyable Gamer IDs */}
                    <View style={{ gap: 8, marginTop: 12 }}>
                      {selectedPlaymate.pubgId && (
                        <MaterialRipple
                          style={[
                            styles.uidRow,
                            {
                              backgroundColor: colors.backgroundElevated,
                              borderColor: colors.border,
                            },
                          ]}
                          onPress={() =>
                            handleCopyTag('In-Game UID', selectedPlaymate.pubgId!)
                          }
                        >
                          <Ionicons name="game-controller" size={16} color="#00A76F" />
                          <Text style={[styles.uidText, { color: colors.text }]}>
                            UID: {selectedPlaymate.pubgId}
                          </Text>
                          <Ionicons
                            name="copy-outline"
                            size={16}
                            color="#00A76F"
                            style={{ marginLeft: 'auto' }}
                          />
                        </MaterialRipple>
                      )}
                      {selectedPlaymate.discordTag && (
                        <MaterialRipple
                          style={[
                            styles.uidRow,
                            {
                              backgroundColor: colors.backgroundElevated,
                              borderColor: colors.border,
                            },
                          ]}
                          onPress={() =>
                            handleCopyTag('Discord Tag', selectedPlaymate.discordTag!)
                          }
                        >
                          <Ionicons name="logo-discord" size={16} color="#5865F2" />
                          <Text style={[styles.uidText, { color: colors.text }]}>
                            Discord: {selectedPlaymate.discordTag}
                          </Text>
                          <Ionicons
                            name="copy-outline"
                            size={16}
                            color="#00A76F"
                            style={{ marginLeft: 'auto' }}
                          />
                        </MaterialRipple>
                      )}
                    </View>
                  </>
                )}
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      {/* LFG Playmate Registration Modal (Web Parity) */}
      <Modal
        visible={lfgModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setLfgModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setLfgModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View
                style={[
                  styles.playmateModalCard,
                  {
                    backgroundColor: colors.backgroundCard,
                    borderColor: '#00A76F',
                  },
                ]}
              >
                <View style={styles.playmateModalHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.playmateModalName, { color: colors.text }]}>
                      List Your Gamer ID
                    </Text>
                    <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
                      Appear in Active Playmates so squads can invite you
                    </Text>
                  </View>
                  <MaterialRipple
                    borderless
                    onPress={() => setLfgModalVisible(false)}
                    style={{ padding: 6 }}
                  >
                    <Ionicons name="close" size={22} color={colors.textSecondary} />
                  </MaterialRipple>
                </View>

                <ScrollView style={{ maxHeight: 380, marginTop: 12 }} showsVerticalScrollIndicator={false}>
                  <Text style={[styles.lfgFieldLabel, { color: colors.textMuted }]}>
                    DISPLAY NAME *
                  </Text>
                  <TextInput
                    style={[
                      styles.lfgInput,
                      {
                        backgroundColor: colors.backgroundElevated,
                        borderColor: colors.border,
                        color: colors.text,
                      },
                    ]}
                    placeholder="e.g. ViperMain"
                    placeholderTextColor={colors.textMuted}
                    value={lfgDisplayName}
                    onChangeText={setLfgDisplayName}
                  />

                  <Text style={[styles.lfgFieldLabel, { color: colors.textMuted }]}>
                    MAIN GAME
                  </Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10 }}>
                    {POPULAR_GAMES.map((g) => (
                      <MaterialRipple
                        key={g.slug}
                        style={[
                          styles.filterChip,
                          {
                            backgroundColor: colors.backgroundElevated,
                            borderColor: colors.border,
                            marginRight: 6,
                          },
                          lfgGame === g.title && styles.filterChipActive,
                        ]}
                        onPress={() => setLfgGame(g.title)}
                      >
                        <Text
                          style={[
                            styles.filterChipText,
                            { color: colors.textSecondary },
                            lfgGame === g.title && styles.filterChipTextActive,
                          ]}
                        >
                          {g.title}
                        </Text>
                      </MaterialRipple>
                    ))}
                  </ScrollView>

                  <Text style={[styles.lfgFieldLabel, { color: colors.textMuted }]}>
                    IN-GAME UID / RIOT ID / STEAM CODE
                  </Text>
                  <TextInput
                    style={[
                      styles.lfgInput,
                      {
                        backgroundColor: colors.backgroundElevated,
                        borderColor: colors.border,
                        color: colors.text,
                      },
                    ]}
                    placeholder="e.g. Viper#NA1 or 518293012"
                    placeholderTextColor={colors.textMuted}
                    value={lfgUid}
                    onChangeText={setLfgUid}
                  />

                  <Text style={[styles.lfgFieldLabel, { color: colors.textMuted }]}>
                    DISCORD USERNAME
                  </Text>
                  <TextInput
                    style={[
                      styles.lfgInput,
                      {
                        backgroundColor: colors.backgroundElevated,
                        borderColor: colors.border,
                        color: colors.text,
                      },
                    ]}
                    placeholder="e.g. @vipermain"
                    placeholderTextColor={colors.textMuted}
                    value={lfgDiscord}
                    onChangeText={setLfgDiscord}
                  />

                  <Text style={[styles.lfgFieldLabel, { color: colors.textMuted }]}>
                    COUNTRY / REGION
                  </Text>
                  <TextInput
                    style={[
                      styles.lfgInput,
                      {
                        backgroundColor: colors.backgroundElevated,
                        borderColor: colors.border,
                        color: colors.text,
                      },
                    ]}
                    placeholder="e.g. United States, Germany, Kenya"
                    placeholderTextColor={colors.textMuted}
                    value={lfgCountry}
                    onChangeText={setLfgCountry}
                  />

                  <Text style={[styles.lfgFieldLabel, { color: colors.textMuted }]}>
                    SHORT BIO / ROLE
                  </Text>
                  <TextInput
                    style={[
                      styles.lfgInput,
                      {
                        backgroundColor: colors.backgroundElevated,
                        borderColor: colors.border,
                        color: colors.text,
                      },
                    ]}
                    placeholder="e.g. Diamond IGL looking for chill evening squad"
                    placeholderTextColor={colors.textMuted}
                    value={lfgBio}
                    onChangeText={setLfgBio}
                  />

                  <View style={styles.lfgSwitchRow}>
                    <Text style={{ color: colors.text, fontSize: 13, fontWeight: '700' }}>
                      Microphone Ready
                    </Text>
                    <Switch
                      value={lfgMicPreferred}
                      onValueChange={setLfgMicPreferred}
                      trackColor={{ false: colors.border, true: '#00A76F' }}
                    />
                  </View>

                  <MaterialRipple
                    style={styles.lfgSaveBtn}
                    onPress={handleSaveLfgProfile}
                    disabled={isSavingLfg}
                  >
                    <LinearGradient
                      colors={['#00A76F', '#007867']}
                      style={styles.lfgSaveGradient}
                    >
                      {isSavingLfg ? (
                        <ActivityIndicator size="small" color="#FFFFFF" />
                      ) : (
                        <>
                          <Ionicons name="checkmark-circle" size={18} color="#FFFFFF" />
                          <Text style={styles.lfgSaveText}>Publish Playmate Profile</Text>
                        </>
                      )}
                    </LinearGradient>
                  </MaterialRipple>
                </ScrollView>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    paddingHorizontal: THEME.spacing.lg,
    paddingTop: THEME.spacing.md,
    paddingBottom: THEME.spacing.sm,
    gap: THEME.spacing.sm,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: THEME.borderRadius.md,
    paddingHorizontal: THEME.spacing.md,
    height: 44,
    ...THEME.shadows.card,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    marginLeft: THEME.spacing.sm,
  },
  hostBtnWrapper: {
    borderRadius: THEME.borderRadius.md,
    overflow: 'hidden',
    ...THEME.shadows.greenGlow,
  },
  hostBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: THEME.spacing.lg,
    height: 44,
    borderRadius: THEME.borderRadius.md,
    gap: 5,
  },
  hostBtnText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 13,
  },
  playmatesSection: {
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  playmatesHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: THEME.spacing.lg,
    marginBottom: 8,
  },
  playmatesSectionTitle: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1,
  },
  joinLfgPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0, 167, 111, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(0, 167, 111, 0.35)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  joinLfgPillText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#00A76F',
  },
  onlineCountPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(0, 167, 111, 0.14)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  livePulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#00A76F',
  },
  onlineCountText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#00A76F',
  },
  playmatesScroll: {
    paddingHorizontal: THEME.spacing.lg,
    gap: 14,
  },
  playmateItem: {
    alignItems: 'center',
    width: 64,
    borderRadius: 12,
  },
  storyRing: {
    width: 54,
    height: 54,
    borderRadius: 27,
    padding: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  storyInner: {
    width: '100%',
    height: '100%',
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  storyAvatarImg: {
    width: '100%',
    height: '100%',
  },
  storyInitial: {
    fontSize: 15,
    fontWeight: '900',
  },
  storyOnlineDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#00A76F',
    borderWidth: 2,
  },
  playmateName: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 4,
  },
  playmateGameTag: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#00A76F',
  },
  filtersWrapper: {
    paddingVertical: 6,
  },
  filterChipsContainer: {
    paddingHorizontal: THEME.spacing.lg,
    gap: THEME.spacing.xs,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: THEME.borderRadius.full,
    borderWidth: 1,
  },
  filterChipActive: {
    backgroundColor: THEME.colors.primaryMuted,
    borderColor: '#00A76F',
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  filterChipTextActive: {
    color: '#00A76F',
    fontWeight: '800',
  },
  secondaryFilterBar: {
    paddingHorizontal: THEME.spacing.lg,
    paddingVertical: 6,
    borderBottomWidth: 1,
  },
  regionChip: {
    marginRight: 6,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: THEME.borderRadius.sm,
    borderWidth: 1,
  },
  regionChipActive: {
    borderColor: THEME.colors.purple,
    backgroundColor: THEME.colors.purpleMuted,
  },
  regionChipText: {
    fontSize: 11,
    fontWeight: '600',
  },
  micToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: THEME.borderRadius.sm,
    borderWidth: 1,
    gap: 4,
  },
  micToggleActive: {
    borderColor: '#00A76F',
    backgroundColor: THEME.colors.primaryMuted,
  },
  micToggleText: {
    fontSize: 11,
    fontWeight: '600',
  },
  micToggleTextActive: {
    color: '#00A76F',
  },
  listContent: {
    padding: THEME.spacing.lg,
    paddingBottom: 110,
    gap: THEME.spacing.md,
  },
  roomRipple: {
    borderRadius: THEME.borderRadius.lg,
    marginBottom: THEME.spacing.xs,
  },
  roomCard: {
    marginBottom: 0,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: THEME.spacing.md,
  },
  gameInfo: {
    flex: 1,
    marginRight: THEME.spacing.md,
  },
  gameBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  gameTitle: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  roomTitle: {
    fontSize: 15,
    fontWeight: '800',
    marginTop: 3,
  },
  slotsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: THEME.spacing.md,
  },
  slotDot: {
    width: 38,
    height: 38,
    borderRadius: THEME.borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  slotDotFilled: {
    backgroundColor: 'rgba(0, 167, 111, 0.16)',
    borderColor: '#00A76F',
  },
  slotDotLeader: {
    backgroundColor: 'rgba(255, 171, 0, 0.16)',
    borderColor: THEME.colors.amber,
  },
  slotDotEmpty: {
    borderStyle: 'dashed',
  },
  slotDotNumber: {
    fontSize: 11,
    fontWeight: '800',
  },
  slotDotNumberFilled: {
    color: '#00A76F',
  },
  joinLobbyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#00A76F',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  joinLobbyPillText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.4,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: THEME.spacing.sm,
    borderTopWidth: 1,
  },
  tagsRow: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
  },
  hostInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  hostText: {
    fontSize: 11,
  },
  hostUsername: {
    fontSize: 11,
    fontWeight: '700',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginTop: THEME.spacing.md,
  },
  emptySubtitle: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: THEME.spacing.lg,
  },
  emptyActionBtnWrapper: {
    borderRadius: THEME.borderRadius.md,
    overflow: 'hidden',
    ...THEME.shadows.greenGlow,
  },
  emptyActionBtn: {
    paddingHorizontal: THEME.spacing.xl,
    paddingVertical: 14,
    borderRadius: THEME.borderRadius.md,
  },
  emptyActionBtnText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 13,
    letterSpacing: 0.5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(5, 8, 12, 0.78)',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  playmateModalCard: {
    borderRadius: 24,
    padding: 20,
    borderWidth: 1.8,
    ...THEME.shadows.dialog,
  },
  playmateModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  playmateModalAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playmateModalAvatarText: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  playmateModalName: {
    fontSize: 18,
    fontWeight: '900',
  },
  playmateModalBio: {
    fontSize: 13,
    lineHeight: 19,
    marginTop: 12,
  },
  uidRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  uidText: {
    fontSize: 13,
    fontWeight: '700',
  },
  lfgFieldLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.7,
    marginBottom: 4,
    marginTop: 4,
  },
  lfgInput: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    marginBottom: 8,
  },
  lfgSwitchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  lfgSaveBtn: {
    borderRadius: 12,
    overflow: 'hidden',
    marginTop: 8,
  },
  lfgSaveGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 13,
    gap: 6,
  },
  lfgSaveText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
  },
});
