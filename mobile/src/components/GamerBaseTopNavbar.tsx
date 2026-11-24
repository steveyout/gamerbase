// GamerBase Material Design 3 Top Navigation Bar using React Native Paper
// Left: Native Menu Button (opens Swipeable MD3 Drawer) + Brand Logo
// Right: Search Action, Notification Bell with Badge, and User Profile / Sign In

import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text as RNText,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import {
  Appbar,
  Avatar,
  Badge as PaperBadge,
  Button,
  Chip,
  Searchbar,
  Surface,
  Text,
} from 'react-native-paper';
import { THEME } from '../constants/theme';
import { useAuthStore } from '../store/useAuthStore';
import { useCommunityStore } from '../store/useCommunityStore';
import { useGameCatalogStore } from '../store/useGameCatalogStore';
import { useNotificationStore } from '../store/useNotificationStore';
import { useThemeStore } from '../store/useThemeStore';
import { gamesApi } from '../services/apiServices';
import { Game } from '../types';
import { GamerBaseDrawer } from './GamerBaseDrawer';
import { MaterialRipple } from './MaterialRipple';

export const GamerBaseTopNavbar: React.FC = () => {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, guestGamertag, isAuthenticated, openAuthModal } = useAuthStore();
  const setActiveSegment = useCommunityStore((s) => s.setActiveSegment);
  const openGameDetails = useGameCatalogStore((s) => s.openGameDetails);
  const setPendingSearchQuery = useGameCatalogStore((s) => s.setPendingSearchQuery);
  const { isDark, colors } = useThemeStore();
  const {
    notifications,
    unreadCount,
    soundEnabled,
    liveToast,
    isLoading: isLoadingNotifs,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    toggleSound,
    dismissToast,
    startRealtimeListener,
    isDrawerOpen,
    setDrawerOpen,
  } = useNotificationStore();

  const [navDrawerOpen, setNavDrawerOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [notifTab, setNotifTab] = useState<'all' | 'unread'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Game[]>([]);
  const [searching, setSearching] = useState(false);
  const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchReqIdRef = useRef(0);

  useEffect(() => {
    startRealtimeListener(user?.id);
  }, [user?.id]);

  useEffect(() => {
    return () => {
      if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    };
  }, []);

  const displayName = user?.username || guestGamertag || 'Gamer';
  const initial = displayName.charAt(0).toUpperCase();

  const handleOpenProfile = () => {
    setActiveSegment('PROFILE');
    router.push('/(tabs)/community');
  };

  const handleLiveSearch = (text: string) => {
    setSearchQuery(text);
    if (searchDebounceRef.current) {
      clearTimeout(searchDebounceRef.current);
    }
    const trimmed = text.trim();
    if (trimmed.length < 2) {
      searchReqIdRef.current += 1;
      setSearching(false);
      setSearchResults([]);
      return;
    }

    const reqId = ++searchReqIdRef.current;
    setSearching(true);
    searchDebounceRef.current = setTimeout(async () => {
      try {
        const res = await gamesApi.listGames({ search: trimmed, limit: 8 });
        if (searchReqIdRef.current === reqId) {
          setSearchResults(res.games);
        }
      } catch {
        if (searchReqIdRef.current === reqId) {
          setSearchResults([]);
        }
      } finally {
        if (searchReqIdRef.current === reqId) {
          setSearching(false);
        }
      }
    }, 250);
  };

  const handleSelectSearchedGame = (game: Game) => {
    openGameDetails(game, 'OVERVIEW');
    setSearchModalOpen(false);
    router.push('/(tabs)');
  };

  const handleSubmitFullSearch = () => {
    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) return;
    setPendingSearchQuery(trimmed);
    setSearchModalOpen(false);
    router.push('/(tabs)');
  };

  const handleNotificationNavigation = (link?: string | null) => {
    if (!link) return;
    const clean = link.toLowerCase();
    if (clean.includes('dashboard') || clean.includes('profile')) {
      setActiveSegment('PROFILE');
      router.push('/(tabs)/community');
    } else if (clean.includes('community') || clean.includes('post')) {
      setActiveSegment('FEED');
      router.push('/(tabs)/community');
    } else if (clean.includes('benchmark')) {
      router.push('/(tabs)/benchmarks');
    } else if (clean.includes('game')) {
      router.push('/(tabs)');
    } else if (clean.includes('squad')) {
      router.push('/(tabs)/squads');
    }
  };

  const filteredNotifications =
    notifTab === 'unread' ? notifications.filter((n) => !n.isRead) : notifications;

  return (
    <>
      <Appbar.Header
        mode="small"
        style={[
          styles.appbarHeader,
          {
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <Appbar.Action
          icon="menu"
          color={colors.text}
          onPress={() => setNavDrawerOpen(true)}
        />

        <MaterialRipple
          rippleColor="rgba(0, 167, 111, 0.2)"
          style={styles.logoContainer}
          onPress={() => router.push('/(tabs)')}
        >
          <Text style={[styles.logoGamer, { color: colors.text }]}>
            Gamer<Text style={[styles.logoBase, { color: colors.primary }]}>Base</Text>
          </Text>
          <View style={[styles.logoDot, { backgroundColor: colors.primary }]} />
        </MaterialRipple>

        <View style={{ flex: 1 }} />

        <Appbar.Action
          icon="magnify"
          color={colors.textSecondary}
          onPress={() => setSearchModalOpen(true)}
        />

        <View style={styles.bellWrap}>
          <Appbar.Action
            icon={unreadCount > 0 ? 'bell' : 'bell-outline'}
            color={unreadCount > 0 ? colors.primary : colors.textSecondary}
            onPress={() => {
              fetchNotifications(true);
              setDrawerOpen(true);
            }}
          />
          {unreadCount > 0 && (
            <PaperBadge size={16} style={styles.paperBadge}>
              {unreadCount > 9 ? '9+' : unreadCount}
            </PaperBadge>
          )}
        </View>

        {isAuthenticated ? (
          <MaterialRipple
            borderless
            rippleColor="rgba(0, 167, 111, 0.3)"
            style={styles.avatarTouch}
            onPress={handleOpenProfile}
          >
            {user?.avatarUrl && user.avatarUrl.startsWith('http') ? (
              <Avatar.Image size={32} source={{ uri: user.avatarUrl }} />
            ) : (
              <Avatar.Text
                size={32}
                label={initial}
                style={{ backgroundColor: colors.primary }}
                labelStyle={{ color: '#FFFFFF', fontWeight: '800', fontSize: 13 }}
              />
            )}
          </MaterialRipple>
        ) : (
          <Button
            mode="contained"
            compact
            onPress={() => openAuthModal('Sign in to access your GamerBase profile and watchlist.')}
            style={styles.signInBtn}
            labelStyle={styles.signInBtnLabel}
          >
            Sign In
          </Button>
        )}
      </Appbar.Header>

      {/* Native Swipeable Material Design 3 Navigation Drawer */}
      <GamerBaseDrawer
        visible={navDrawerOpen}
        onDismiss={() => setNavDrawerOpen(false)}
      />

      {/* Live Incoming Notification Banner Toast */}
      {liveToast && (
        <Surface
          elevation={3}
          style={[
            styles.liveToastBanner,
            {
              backgroundColor: colors.backgroundCard,
              borderColor: colors.primary,
            },
          ]}
        >
          <MaterialRipple
            style={styles.liveToastContent}
            onPress={() => {
              markAsRead(liveToast.id);
              dismissToast();
              if (liveToast.link) {
                handleNotificationNavigation(liveToast.link);
              } else {
                setDrawerOpen(true);
              }
            }}
          >
            <View style={[styles.liveToastIconWrap, { backgroundColor: colors.primary }]}>
              <Ionicons name="notifications" size={18} color="#FFFFFF" />
            </View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <View style={styles.liveToastHeaderRow}>
                <Text style={[styles.liveToastBadge, { color: colors.primaryLight }]}>
                  LIVE NOTIFICATION
                </Text>
                <Text style={[styles.liveToastTime, { color: colors.textMuted }]}>Just now</Text>
              </View>
              <RNText
                style={[styles.liveToastTitle, { color: colors.text }]}
                numberOfLines={1}
              >
                {liveToast.title}
              </RNText>
              <RNText
                style={[styles.liveToastMessage, { color: colors.textSecondary }]}
                numberOfLines={2}
              >
                {liveToast.message}
              </RNText>
            </View>
            <MaterialRipple
              borderless
              style={{ padding: 6 }}
              onPress={dismissToast}
            >
              <Ionicons name="close" size={18} color={colors.textSecondary} />
            </MaterialRipple>
          </MaterialRipple>
        </Surface>
      )}

      {/* Search Modal with React Native Paper Searchbar */}
      <Modal
        visible={searchModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setSearchModalOpen(false)}
      >
        <TouchableWithoutFeedback onPress={() => setSearchModalOpen(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <Surface
                elevation={5}
                style={[
                  styles.searchCard,
                  {
                    marginTop: Math.max(insets.top, 16) + 50,
                    backgroundColor: colors.backgroundCard,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Searchbar
                  placeholder="Search games, studios, or genres..."
                  value={searchQuery}
                  onChangeText={handleLiveSearch}
                  onIconPress={handleSubmitFullSearch}
                  loading={searching}
                  style={{
                    backgroundColor: colors.backgroundElevated,
                    borderRadius: 14,
                  }}
                  inputStyle={{ color: colors.text, fontSize: 14 }}
                  {...({ onSubmitEditing: handleSubmitFullSearch, returnKeyType: 'search' } as any)}
                />

                {/* Popular Searches when query is short */}
                {searchQuery.trim().length < 2 && (
                  <View style={{ marginTop: 12 }}>
                    <Text style={[styles.shortcutsTitle, { color: colors.textSecondary }]}>
                      POPULAR SEARCHES
                    </Text>
                    <View style={styles.pillsRow}>
                      {['Cyberpunk 2077', 'Elden Ring', "Baldur's Gate 3", 'GTA V'].map((term) => (
                        <Chip
                          key={term}
                          compact
                          icon="magnify"
                          mode="outlined"
                          onPress={() => handleLiveSearch(term)}
                        >
                          {term}
                        </Chip>
                      ))}
                    </View>
                  </View>
                )}

                {/* Live Search Results */}
                {searchResults.length > 0 && (
                  <View style={{ marginTop: 12 }}>
                    <Text style={[styles.shortcutsTitle, { color: colors.textSecondary }]}>
                      MATCHING GAMES ({searchResults.length})
                    </Text>
                    <ScrollView
                      style={{ maxHeight: 270 }}
                      keyboardShouldPersistTaps="handled"
                      showsVerticalScrollIndicator={false}
                      contentContainerStyle={{ gap: 6 }}
                    >
                      {searchResults.map((g) => (
                        <MaterialRipple
                          key={String(g.id || g.slug)}
                          style={[
                            styles.searchResultRow,
                            {
                              backgroundColor: colors.backgroundElevated,
                              borderColor: colors.border,
                            },
                          ]}
                          onPress={() => handleSelectSearchedGame(g)}
                        >
                          {g.coverUrl ? (
                            <Image
                              source={{ uri: g.coverUrl }}
                              style={styles.searchResultThumb}
                            />
                          ) : (
                            <View
                              style={[
                                styles.searchResultThumb,
                                {
                                  backgroundColor: colors.primaryMuted,
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                },
                              ]}
                            >
                              <Ionicons name="game-controller-outline" size={16} color={colors.primary} />
                            </View>
                          )}
                          <View style={{ flex: 1, minWidth: 0 }}>
                            <RNText
                              style={[styles.searchResultTitle, { color: colors.text }]}
                              numberOfLines={1}
                            >
                              {g.title}
                            </RNText>
                            <RNText
                              style={[styles.searchResultSub, { color: colors.textSecondary }]}
                              numberOfLines={1}
                            >
                              {(g.genres || []).slice(0, 2).join(' • ') || g.developer || 'PC Game'} • MC{' '}
                              {g.metacriticScore || 88}
                            </RNText>
                          </View>
                          <Ionicons name="chevron-forward" size={16} color={colors.primary} />
                        </MaterialRipple>
                      ))}
                    </ScrollView>

                    {searchQuery.trim().length >= 2 && (
                      <Button
                        compact
                        mode="text"
                        icon="arrow-right"
                        onPress={handleSubmitFullSearch}
                        style={{ marginTop: 6, alignSelf: 'flex-start' }}
                      >
                        See all results for "{searchQuery.trim()}"
                      </Button>
                    )}
                  </View>
                )}

                {searchQuery.trim().length >= 2 && !searching && searchResults.length === 0 && (
                  <View style={styles.searchEmptyBox}>
                    <Ionicons name="search-outline" size={26} color={colors.textMuted} />
                    <Text style={[styles.searchEmptyText, { color: colors.textSecondary }]}>
                      No games matched "{searchQuery.trim()}".
                    </Text>
                    <Button compact mode="contained-tonal" onPress={handleSubmitFullSearch}>
                      Filter catalog for "{searchQuery.trim()}"
                    </Button>
                  </View>
                )}

                {/* Quick Shortcuts with Paper Chips */}
                <View style={styles.quickShortcuts}>
                  <Text style={[styles.shortcutsTitle, { color: colors.textSecondary }]}>
                    QUICK NAVIGATION
                  </Text>
                  <View style={styles.pillsRow}>
                    <Chip
                      icon="filmstrip"
                      mode="outlined"
                      onPress={() => {
                        setSearchModalOpen(false);
                        router.push('/(tabs)');
                      }}
                    >
                      Discover
                    </Chip>
                    <Chip
                      icon="bookmark"
                      mode="outlined"
                      onPress={() => {
                        setSearchModalOpen(false);
                        router.push('/(tabs)/watchlist');
                      }}
                    >
                      Watchlist
                    </Chip>
                    <Chip
                      icon="speedometer"
                      mode="outlined"
                      onPress={() => {
                        setSearchModalOpen(false);
                        router.push('/(tabs)/benchmarks');
                      }}
                    >
                      Benchmarks
                    </Chip>
                    <Chip
                      icon="account-group"
                      mode="outlined"
                      onPress={() => {
                        setSearchModalOpen(false);
                        router.push('/(tabs)/squads');
                      }}
                    >
                      Squads
                    </Chip>
                    <Chip
                      icon="shield-check"
                      mode="outlined"
                      onPress={() => {
                        setSearchModalOpen(false);
                        router.push('/modal');
                      }}
                    >
                      Overview & Privacy
                    </Chip>
                  </View>
                </View>
              </Surface>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      {/* Real-Time Notifications Drawer Modal */}
      <Modal
        visible={isDrawerOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setDrawerOpen(false)}
      >
        <TouchableWithoutFeedback onPress={() => setDrawerOpen(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <Surface
                elevation={5}
                style={[
                  styles.notificationsCard,
                  {
                    marginTop: Math.max(insets.top, 16) + 46,
                    backgroundColor: colors.backgroundCard,
                    borderColor: colors.border,
                  },
                ]}
              >
                <View
                  style={[
                    styles.notificationsHeader,
                    { borderBottomColor: colors.border },
                  ]}
                >
                  <View style={styles.notificationsTitleRow}>
                    <Ionicons name="notifications" size={18} color={colors.primary} />
                    <Text style={[styles.notificationsTitle, { color: colors.text }]}>
                      NOTIFICATIONS ({notifications.length})
                    </Text>
                  </View>
                  <View style={styles.notifHeaderActions}>
                    <Chip
                      compact
                      icon={soundEnabled ? 'volume-high' : 'volume-off'}
                      selected={soundEnabled}
                      onPress={toggleSound}
                    >
                      {soundEnabled ? 'Sound On' : 'Muted'}
                    </Chip>

                    {unreadCount > 0 && (
                      <MaterialRipple
                        style={styles.markAllBtn}
                        onPress={markAllAsRead}
                      >
                        <Ionicons name="checkmark-done" size={16} color={colors.primary} />
                      </MaterialRipple>
                    )}

                    <MaterialRipple
                      borderless
                      onPress={() => setDrawerOpen(false)}
                      style={styles.closeModalButton}
                    >
                      <Ionicons name="close" size={20} color={colors.textSecondary} />
                    </MaterialRipple>
                  </View>
                </View>

                {/* Filter Chips: All vs Unread */}
                <View style={styles.notifFilterRow}>
                  <Chip
                    compact
                    selected={notifTab === 'all'}
                    onPress={() => setNotifTab('all')}
                  >
                    All ({notifications.length})
                  </Chip>
                  <Chip
                    compact
                    selected={notifTab === 'unread'}
                    onPress={() => setNotifTab('unread')}
                  >
                    Unread ({unreadCount})
                  </Chip>
                </View>

                <ScrollView
                  style={{ maxHeight: 370 }}
                  showsVerticalScrollIndicator={false}
                >
                  {isLoadingNotifs && notifications.length === 0 ? (
                    <View style={styles.emptyNotifBox}>
                      <ActivityIndicator size="small" color={colors.primary} />
                      <Text style={[styles.emptyNotifText, { color: colors.textSecondary }]}>
                        Syncing live alerts...
                      </Text>
                    </View>
                  ) : filteredNotifications.length === 0 ? (
                    <View style={styles.emptyNotifBox}>
                      <Ionicons
                        name="notifications-off-outline"
                        size={32}
                        color={colors.textMuted}
                      />
                      <Text style={[styles.emptyNotifText, { color: colors.textSecondary }]}>
                        {notifTab === 'unread'
                          ? 'You have read all your notifications!'
                          : 'No notifications yet.'}
                      </Text>
                    </View>
                  ) : (
                    filteredNotifications.map((notif) => {
                      const isRank = notif.type === 'rank_up' || notif.type === 'benchmark_verified';
                      const iconName = isRank
                        ? 'trophy'
                        : notif.type === 'reply'
                          ? 'chatbubbles'
                          : 'megaphone';
                      const iconColor = isRank ? colors.amber : colors.primary;

                      return (
                        <MaterialRipple
                          key={String(notif.id)}
                          style={[
                            styles.notificationItem,
                            {
                              borderBottomColor: colors.border,
                              backgroundColor: !notif.isRead
                                ? colors.primaryMuted
                                : 'transparent',
                            },
                          ]}
                          onPress={() => {
                            markAsRead(notif.id);
                            setDrawerOpen(false);
                            handleNotificationNavigation(notif.link);
                          }}
                        >
                          <View
                            style={[
                              styles.notificationIconBox,
                              {
                                backgroundColor: isRank
                                  ? colors.amberMuted
                                  : colors.primaryMuted,
                              },
                            ]}
                          >
                            <Ionicons name={iconName as any} size={18} color={iconColor} />
                          </View>
                          <View style={styles.notificationTextBox}>
                            <View style={styles.notificationTopLine}>
                              <RNText
                                style={[
                                  styles.notificationItemTitle,
                                  { color: colors.text },
                                ]}
                                numberOfLines={1}
                              >
                                {notif.title}
                              </RNText>
                              <View style={styles.notifTimeWrap}>
                                {!notif.isRead && (
                                  <View
                                    style={[
                                      styles.unreadItemDot,
                                      { backgroundColor: colors.primary },
                                    ]}
                                  />
                                )}
                                <Text style={[styles.notificationTime, { color: colors.primary }]}>
                                  {notif.createdAt}
                                </Text>
                              </View>
                            </View>
                            <Text
                              style={[
                                styles.notificationDesc,
                                { color: colors.textSecondary },
                              ]}
                            >
                              {notif.message}
                            </Text>
                          </View>
                        </MaterialRipple>
                      );
                    })
                  )}
                </ScrollView>
              </Surface>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  appbarHeader: {
    borderBottomWidth: 1,
    paddingRight: 8,
    elevation: 0,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    paddingVertical: 4,
    paddingHorizontal: 2,
    borderRadius: THEME.borderRadius.sm,
  },
  logoGamer: {
    fontSize: 21,
    fontWeight: '900',
    letterSpacing: -0.6,
  },
  logoBase: {
    fontSize: 21,
    fontWeight: '900',
    letterSpacing: -0.6,
  },
  logoDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    marginLeft: 3,
  },
  bellWrap: {
    position: 'relative',
  },
  paperBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: '#FF5630',
    color: '#FFFFFF',
    fontWeight: '900',
  },
  avatarTouch: {
    marginLeft: 4,
    marginRight: 4,
    borderRadius: 16,
  },
  signInBtn: {
    marginLeft: 4,
    borderRadius: 999,
  },
  signInBtnLabel: {
    fontSize: 11.5,
    fontWeight: '800',
    marginVertical: 5,
    marginHorizontal: 10,
  },
  liveToastBanner: {
    marginHorizontal: 12,
    marginTop: 6,
    marginBottom: 4,
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
  },
  liveToastContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 10,
  },
  liveToastIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  liveToastHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  liveToastBadge: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  liveToastTime: {
    fontSize: 10,
    fontWeight: '700',
  },
  liveToastTitle: {
    fontSize: 13,
    fontWeight: '800',
  },
  liveToastMessage: {
    fontSize: 12,
    lineHeight: 16,
    marginTop: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 20, 26, 0.72)',
    paddingHorizontal: 16,
  },
  searchCard: {
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
  },
  searchResultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    borderRadius: 12,
    borderWidth: 1,
    gap: 10,
  },
  searchResultThumb: {
    width: 36,
    height: 46,
    borderRadius: 6,
  },
  searchResultTitle: {
    fontSize: 13,
    fontWeight: '800',
  },
  searchResultSub: {
    fontSize: 11,
    marginTop: 2,
  },
  searchEmptyBox: {
    alignItems: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  searchEmptyText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  quickShortcuts: {
    marginTop: 16,
  },
  shortcutsTitle: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 10,
  },
  pillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  notificationsCard: {
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
  },
  notificationsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    paddingBottom: 10,
    borderBottomWidth: 1,
  },
  notificationsTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  notificationsTitle: {
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  notifHeaderActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  markAllBtn: {
    padding: 4,
    borderRadius: 8,
  },
  closeModalButton: {
    padding: 4,
  },
  notifFilterRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  emptyNotifBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 28,
    gap: 8,
  },
  emptyNotifText: {
    fontSize: 12,
    fontWeight: '600',
  },
  notificationItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderRadius: 10,
  },
  notificationIconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    marginTop: 2,
  },
  notificationTextBox: {
    flex: 1,
    minWidth: 0,
  },
  notificationTopLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
    gap: 8,
  },
  notificationItemTitle: {
    flex: 1,
    fontSize: 13,
    fontWeight: '800',
  },
  notifTimeWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  unreadItemDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  notificationTime: {
    fontSize: 10,
    fontWeight: '700',
  },
  notificationDesc: {
    fontSize: 12,
    lineHeight: 16,
  },
});
