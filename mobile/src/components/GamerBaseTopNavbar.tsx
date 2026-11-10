// GamerBase Top Navigation Bar
// Styled to match reference screenshot: Brand logo on the left,
// floating capsule pill [Theme Switcher | Search | Notification Bell | Sign In / Avatar] on the right.

import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { THEME } from '../constants/theme';
import { useAuthStore } from '../store/useAuthStore';
import { useCommunityStore } from '../store/useCommunityStore';
import { useNotificationStore } from '../store/useNotificationStore';
import { useThemeStore } from '../store/useThemeStore';
import { gamesApi } from '../services/apiServices';
import { Game } from '../types';
import { MaterialRipple } from './MaterialRipple';

export const GamerBaseTopNavbar: React.FC = () => {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, guestGamertag, isAuthenticated, openAuthModal } = useAuthStore();
  const setActiveSegment = useCommunityStore((s) => s.setActiveSegment);
  const { isDark, colors, toggleTheme } = useThemeStore();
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

  const [searchModalOpen, setSearchModalOpen] = useState(false);
  // modal open controlled by useNotificationStore (isDrawerOpen / setDrawerOpen)
  const [notifTab, setNotifTab] = useState<'all' | 'unread'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Game[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    startRealtimeListener(user?.id);
  }, [user?.id]);

  const displayName = user?.username || guestGamertag || 'Gamer';
  const initial = displayName.charAt(0).toUpperCase();

  const handleOpenProfile = () => {
    setActiveSegment('PROFILE');
    router.push('/(tabs)/community');
  };

  const handleLiveSearch = async (text: string) => {
    setSearchQuery(text);
    if (text.trim().length < 2) {
      setSearchResults([]);
      return;
    }
    setSearching(true);
    try {
      const res = await gamesApi.listGames({ search: text.trim(), limit: 5 });
      setSearchResults(res.games);
    } catch {
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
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
      router.push('/(tabs)/can-i-run-it');
    } else if (clean.includes('squad')) {
      router.push('/(tabs)');
    }
  };

  const filteredNotifications =
    notifTab === 'unread' ? notifications.filter((n) => !n.isRead) : notifications;

  return (
    <>
      <View
        style={[
          styles.container,
          {
            paddingTop: Math.max(insets.top, 12),
            backgroundColor: isDark ? '#0D1613' : '#FFFFFF',
            borderBottomColor: isDark
              ? 'rgba(0, 230, 118, 0.16)'
              : 'rgba(0, 167, 111, 0.18)',
          },
        ]}
      >
        {/* Left: Signature Brand Logo */}
        <MaterialRipple
          rippleColor="rgba(0, 230, 118, 0.2)"
          style={styles.logoContainer}
          onPress={() => router.push('/(tabs)')}
        >
          <Text style={[styles.logoGamer, { color: colors.text }]}>
            Gamer<Text style={styles.logoBase}>Base</Text>
          </Text>
          <View style={styles.logoDot} />
        </MaterialRipple>

        {/* Right: Floating Capsule Pill [ ☀️/🌙 | 🔍 | 🔔 | Profile / Sign In ] */}
        <View
          style={[
            styles.capsulePill,
            {
              backgroundColor: isDark ? '#13221D' : '#EEF6F3',
              borderColor: isDark
                ? 'rgba(0, 230, 118, 0.35)'
                : 'rgba(0, 167, 111, 0.35)',
            },
          ]}
        >
          {/* 1. Theme Switcher Button */}
          <MaterialRipple
            borderless
            rippleColor="rgba(0, 230, 118, 0.3)"
            style={styles.capsuleIconButton}
            onPress={toggleTheme}
          >
            <Ionicons
              name={isDark ? 'sunny-outline' : 'moon-outline'}
              size={18}
              color={isDark ? '#FFAB00' : '#007867'}
            />
          </MaterialRipple>

          {/* 2. Search Icon Button */}
          <MaterialRipple
            borderless
            rippleColor="rgba(0, 230, 118, 0.3)"
            style={styles.capsuleIconButton}
            onPress={() => setSearchModalOpen(true)}
          >
            <Ionicons
              name="search-outline"
              size={18}
              color={isDark ? '#A3C2B7' : '#3C5A50'}
            />
          </MaterialRipple>

          {/* 3. Notification Bell Button with Unread Count */}
          <MaterialRipple
            borderless
            rippleColor="rgba(0, 230, 118, 0.3)"
            style={styles.capsuleIconButton}
            onPress={() => {
              fetchNotifications(true);
              setDrawerOpen(true);
            }}
          >
            <Ionicons
              name={unreadCount > 0 ? 'notifications' : 'notifications-outline'}
              size={18}
              color={unreadCount > 0 ? '#00E676' : isDark ? '#A3C2B7' : '#3C5A50'}
            />
            {unreadCount > 0 && (
              <View style={styles.unreadBadge}>
                <Text style={styles.unreadBadgeText}>
                  {unreadCount > 9 ? '9+' : unreadCount}
                </Text>
              </View>
            )}
          </MaterialRipple>

          {/* 4. User Profile Avatar (opens Profile tab directly) or Sign In + Guest Profile */}
          {isAuthenticated ? (
            <MaterialRipple
              borderless
              rippleColor="rgba(0, 230, 118, 0.4)"
              style={styles.avatarRipple}
              onPress={handleOpenProfile}
            >
              <View style={styles.avatarBorder}>
                {user?.avatarUrl && user.avatarUrl.startsWith('http') ? (
                  <Image source={{ uri: user.avatarUrl }} style={styles.avatarImage} />
                ) : (
                  <LinearGradient
                    colors={['#5BE49B', '#00A76F', '#004B50']}
                    style={styles.avatarFallback}
                  >
                    <Text style={styles.avatarInitial}>{initial}</Text>
                  </LinearGradient>
                )}
                <View
                  style={[
                    styles.onlineBadge,
                    { borderColor: isDark ? '#13221D' : '#EEF6F3' },
                  ]}
                />
              </View>
            </MaterialRipple>
          ) : (
            <View style={styles.guestRightActions}>
              <MaterialRipple
                borderless
                rippleColor="rgba(0, 230, 118, 0.3)"
                style={styles.capsuleIconButton}
                onPress={handleOpenProfile}
              >
                <Ionicons
                  name="person-circle-outline"
                  size={20}
                  color={isDark ? '#A3C2B7' : '#3C5A50'}
                />
              </MaterialRipple>
              <MaterialRipple
                rippleColor="rgba(255, 255, 255, 0.35)"
                style={styles.signInPillBtn}
                onPress={() => openAuthModal('Sign in to access your GamerBase profile and post.')}
              >
                <LinearGradient
                  colors={['#00E676', '#00A76F']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.signInPillGradient}
                >
                  <Ionicons name="log-in-outline" size={14} color="#051A10" />
                  <Text style={styles.signInPillText}>Sign In</Text>
                </LinearGradient>
              </MaterialRipple>
            </View>
          )}
        </View>
      </View>

      {/* Live Incoming Notification Banner Toast */}
      {liveToast && (
        <View
          style={[
            styles.liveToastBanner,
            {
              backgroundColor: isDark ? '#11261E' : '#ECFDF5',
              borderColor: '#00E676',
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
            <View style={styles.liveToastIconWrap}>
              <Ionicons name="notifications" size={18} color="#051A10" />
            </View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <View style={styles.liveToastHeaderRow}>
                <Text style={styles.liveToastBadge}>LIVE NOTIFICATION</Text>
                <Text style={[styles.liveToastTime, { color: colors.textMuted }]}>Just now</Text>
              </View>
              <Text
                style={[styles.liveToastTitle, { color: colors.text }]}
                numberOfLines={1}
              >
                {liveToast.title}
              </Text>
              <Text
                style={[styles.liveToastMessage, { color: colors.textSecondary }]}
                numberOfLines={2}
              >
                {liveToast.message}
              </Text>
            </View>
            <MaterialRipple
              borderless
              style={{ padding: 6 }}
              onPress={dismissToast}
            >
              <Ionicons name="close" size={18} color={colors.textSecondary} />
            </MaterialRipple>
          </MaterialRipple>
        </View>
      )}

      {/* Search Modal */}
      <Modal
        visible={searchModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setSearchModalOpen(false)}
      >
        <TouchableWithoutFeedback onPress={() => setSearchModalOpen(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View
                style={[
                  styles.searchCard,
                  {
                    marginTop: Math.max(insets.top, 16) + 50,
                    backgroundColor: colors.backgroundCard,
                    borderColor: colors.borderHighlight,
                  },
                ]}
              >
                <View
                  style={[
                    styles.searchBar,
                    {
                      backgroundColor: colors.backgroundElevated,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Ionicons name="search" size={20} color="#00E676" style={styles.searchIcon} />
                  <TextInput
                    style={[styles.searchInput, { color: colors.text }]}
                    placeholder="Search games, squads, benchmarks..."
                    placeholderTextColor={colors.textMuted}
                    value={searchQuery}
                    onChangeText={handleLiveSearch}
                    autoFocus
                  />
                  {searching && <ActivityIndicator size="small" color="#00E676" />}
                  {searchQuery.length > 0 && !searching && (
                    <MaterialRipple
                      borderless
                      style={styles.clearButton}
                      onPress={() => handleLiveSearch('')}
                    >
                      <Ionicons name="close-circle" size={18} color={colors.textMuted} />
                    </MaterialRipple>
                  )}
                </View>

                {/* Live Search Results */}
                {searchResults.length > 0 && (
                  <View style={{ marginTop: 12, gap: 6 }}>
                    <Text style={[styles.shortcutsTitle, { color: colors.textSecondary }]}>
                      MATCHING GAMES ({searchResults.length})
                    </Text>
                    {searchResults.map((g) => (
                      <MaterialRipple
                        key={g.id}
                        style={[
                          styles.searchResultRow,
                          {
                            backgroundColor: colors.backgroundElevated,
                            borderColor: colors.border,
                          },
                        ]}
                        onPress={() => {
                          setSearchModalOpen(false);
                          router.push('/(tabs)/can-i-run-it');
                        }}
                      >
                        <Image
                          source={{ uri: g.coverUrl }}
                          style={styles.searchResultThumb}
                        />
                        <View style={{ flex: 1 }}>
                          <Text
                            style={[styles.searchResultTitle, { color: colors.text }]}
                            numberOfLines={1}
                          >
                            {g.title}
                          </Text>
                          <Text
                            style={[styles.searchResultSub, { color: colors.textSecondary }]}
                            numberOfLines={1}
                          >
                            {(g.genres || []).slice(0, 2).join(' • ')} • MC {g.metacriticScore || 88}
                          </Text>
                        </View>
                        <Ionicons name="chevron-forward" size={16} color="#00E676" />
                      </MaterialRipple>
                    ))}
                  </View>
                )}

                {/* Quick Shortcuts */}
                <View style={styles.quickShortcuts}>
                  <Text style={[styles.shortcutsTitle, { color: colors.textSecondary }]}>
                    QUICK NAVIGATION
                  </Text>
                  <View style={styles.pillsRow}>
                    <MaterialRipple
                      style={[
                        styles.shortcutPill,
                        {
                          backgroundColor: colors.backgroundElevated,
                          borderColor: colors.border,
                        },
                      ]}
                      onPress={() => {
                        setSearchModalOpen(false);
                        router.push('/(tabs)/can-i-run-it');
                      }}
                    >
                      <Ionicons name="game-controller" size={14} color="#00E676" />
                      <Text style={[styles.shortcutText, { color: colors.text }]}>
                        Games & Cast
                      </Text>
                    </MaterialRipple>
                    <MaterialRipple
                      style={[
                        styles.shortcutPill,
                        {
                          backgroundColor: colors.backgroundElevated,
                          borderColor: colors.border,
                        },
                      ]}
                      onPress={() => {
                        setSearchModalOpen(false);
                        router.push('/(tabs)');
                      }}
                    >
                      <Ionicons name="people" size={14} color="#00E676" />
                      <Text style={[styles.shortcutText, { color: colors.text }]}>
                        Open Squads
                      </Text>
                    </MaterialRipple>
                    <MaterialRipple
                      style={[
                        styles.shortcutPill,
                        {
                          backgroundColor: colors.backgroundElevated,
                          borderColor: colors.border,
                        },
                      ]}
                      onPress={() => {
                        setSearchModalOpen(false);
                        router.push('/(tabs)/benchmarks');
                      }}
                    >
                      <Ionicons name="speedometer" size={14} color="#00E676" />
                      <Text style={[styles.shortcutText, { color: colors.text }]}>
                        FPS Benchmarks
                      </Text>
                    </MaterialRipple>
                    <MaterialRipple
                      style={[
                        styles.shortcutPill,
                        {
                          backgroundColor: colors.backgroundElevated,
                          borderColor: colors.border,
                        },
                      ]}
                      onPress={() => {
                        setSearchModalOpen(false);
                        handleOpenProfile();
                      }}
                    >
                      <Ionicons name="person" size={14} color="#00E676" />
                      <Text style={[styles.shortcutText, { color: colors.text }]}>
                        My Profile & Rig
                      </Text>
                    </MaterialRipple>
                  </View>
                </View>
              </View>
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
              <View
                style={[
                  styles.notificationsCard,
                  {
                    marginTop: Math.max(insets.top, 16) + 46,
                    backgroundColor: colors.backgroundCard,
                    borderColor: colors.borderHighlight,
                  },
                ]}
              >
                {/* Header */}
                <View
                  style={[
                    styles.notificationsHeader,
                    { borderBottomColor: colors.border },
                  ]}
                >
                  <View style={styles.notificationsTitleRow}>
                    <Ionicons name="notifications" size={18} color="#00E676" />
                    <Text style={[styles.notificationsTitle, { color: colors.text }]}>
                      NOTIFICATIONS ({notifications.length})
                    </Text>
                  </View>
                  <View style={styles.notifHeaderActions}>
                    {/* Sound Chime Toggle */}
                    <MaterialRipple
                      style={[
                        styles.soundTogglePill,
                        {
                          backgroundColor: soundEnabled
                            ? 'rgba(0, 230, 118, 0.14)'
                            : colors.backgroundElevated,
                          borderColor: soundEnabled ? '#00E676' : colors.border,
                        },
                      ]}
                      onPress={toggleSound}
                    >
                      <Ionicons
                        name={soundEnabled ? 'volume-high' : 'volume-mute'}
                        size={14}
                        color={soundEnabled ? '#00E676' : colors.textMuted}
                      />
                      <Text
                        style={[
                          styles.soundToggleText,
                          { color: soundEnabled ? '#00E676' : colors.textMuted },
                        ]}
                      >
                        {soundEnabled ? 'Sound On' : 'Muted'}
                      </Text>
                    </MaterialRipple>

                    {unreadCount > 0 && (
                      <MaterialRipple
                        style={styles.markAllBtn}
                        onPress={markAllAsRead}
                      >
                        <Ionicons name="checkmark-done" size={16} color="#00E676" />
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

                {/* Filter Tabs: All vs Unread */}
                <View style={styles.notifFilterRow}>
                  <MaterialRipple
                    style={[
                      styles.notifFilterTab,
                      notifTab === 'all' && styles.notifFilterTabActive,
                    ]}
                    onPress={() => setNotifTab('all')}
                  >
                    <Text
                      style={[
                        styles.notifFilterTabText,
                        { color: notifTab === 'all' ? '#00E676' : colors.textSecondary },
                      ]}
                    >
                      All ({notifications.length})
                    </Text>
                  </MaterialRipple>
                  <MaterialRipple
                    style={[
                      styles.notifFilterTab,
                      notifTab === 'unread' && styles.notifFilterTabActive,
                    ]}
                    onPress={() => setNotifTab('unread')}
                  >
                    <Text
                      style={[
                        styles.notifFilterTabText,
                        { color: notifTab === 'unread' ? '#00E676' : colors.textSecondary },
                      ]}
                    >
                      Unread ({unreadCount})
                    </Text>
                  </MaterialRipple>
                </View>

                {/* Notifications List */}
                <ScrollView
                  style={{ maxHeight: 370 }}
                  showsVerticalScrollIndicator={false}
                >
                  {isLoadingNotifs && notifications.length === 0 ? (
                    <View style={styles.emptyNotifBox}>
                      <ActivityIndicator size="small" color="#00E676" />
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
                      const iconColor = isRank ? '#FFAB00' : '#00E676';

                      return (
                        <MaterialRipple
                          key={String(notif.id)}
                          style={[
                            styles.notificationItem,
                            {
                              borderBottomColor: colors.border,
                              backgroundColor: !notif.isRead
                                ? isDark
                                  ? 'rgba(0, 230, 118, 0.06)'
                                  : 'rgba(0, 167, 111, 0.06)'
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
                                  ? 'rgba(255, 171, 0, 0.14)'
                                  : 'rgba(0, 230, 118, 0.12)',
                              },
                            ]}
                          >
                            <Ionicons name={iconName as any} size={18} color={iconColor} />
                          </View>
                          <View style={styles.notificationTextBox}>
                            <View style={styles.notificationTopLine}>
                              <Text
                                style={[
                                  styles.notificationItemTitle,
                                  { color: colors.text },
                                ]}
                                numberOfLines={1}
                              >
                                {notif.title}
                              </Text>
                              <View style={styles.notifTimeWrap}>
                                {!notif.isRead && <View style={styles.unreadItemDot} />}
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
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 10,
    borderBottomWidth: 1,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    paddingVertical: 4,
    paddingHorizontal: 2,
    borderRadius: THEME.borderRadius.sm,
  },
  logoGamer: {
    fontSize: 23,
    fontWeight: '900',
    letterSpacing: -0.6,
  },
  logoBase: {
    fontSize: 23,
    fontWeight: '900',
    color: '#00E676',
    letterSpacing: -0.6,
  },
  logoDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#00E676',
    marginLeft: 3,
  },
  capsulePill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 9999,
    borderWidth: 1.5,
    paddingLeft: 6,
    paddingRight: 4,
    paddingVertical: 3,
    height: 44,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  capsuleIconButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    marginRight: 2,
  },
  unreadBadge: {
    position: 'absolute',
    top: 2,
    right: 2,
    minWidth: 15,
    height: 15,
    borderRadius: 7.5,
    backgroundColor: '#FF5722',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  unreadBadgeText: {
    fontSize: 9,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  guestRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarRipple: {
    borderRadius: 17,
  },
  avatarBorder: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1.5,
    borderColor: '#00E676',
    overflow: 'visible',
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImage: {
    width: 31,
    height: 31,
    borderRadius: 15.5,
  },
  avatarFallback: {
    width: 31,
    height: 31,
    borderRadius: 15.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    fontSize: 14,
    fontWeight: '800',
    color: '#051A10',
  },
  onlineBadge: {
    position: 'absolute',
    bottom: -1,
    right: -1,
    width: 9,
    height: 9,
    borderRadius: 4.5,
    backgroundColor: '#22C55E',
    borderWidth: 1.5,
  },
  signInPillBtn: {
    borderRadius: 999,
    overflow: 'hidden',
    marginLeft: 2,
  },
  signInPillGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 999,
  },
  signInPillText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#051A10',
  },
  liveToastBanner: {
    marginHorizontal: 12,
    marginTop: 6,
    marginBottom: 4,
    borderRadius: 14,
    borderWidth: 1.5,
    overflow: 'hidden',
    ...THEME.shadows.card,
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
    backgroundColor: '#00E676',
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
    color: '#00E676',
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
    backgroundColor: 'rgba(5, 8, 12, 0.78)',
    paddingHorizontal: 16,
  },
  searchCard: {
    borderRadius: THEME.borderRadius.xl,
    padding: 16,
    borderWidth: 1.8,
    ...THEME.shadows.dialog,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: THEME.borderRadius.lg,
    paddingHorizontal: 12,
    height: 48,
    borderWidth: 1,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
  },
  clearButton: {
    padding: 4,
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
  shortcutPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: THEME.borderRadius.full,
    borderWidth: 1,
  },
  shortcutText: {
    fontSize: 12,
    fontWeight: '700',
  },
  notificationsCard: {
    borderRadius: THEME.borderRadius.xl,
    padding: 16,
    borderWidth: 1.8,
    ...THEME.shadows.dialog,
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
  soundTogglePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  soundToggleText: {
    fontSize: 10,
    fontWeight: '800',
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
  notifFilterTab: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.2)',
  },
  notifFilterTabActive: {
    borderColor: '#00E676',
    backgroundColor: 'rgba(0, 230, 118, 0.12)',
  },
  notifFilterTabText: {
    fontSize: 11,
    fontWeight: '800',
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
    backgroundColor: '#00E676',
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
