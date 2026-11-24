import React, { useEffect, useState, useCallback } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Linking,
  Modal,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { THEME } from '../../src/constants/theme';
import { Card } from '../../src/components/Card';
import { Badge } from '../../src/components/Badge';
import { MaterialRipple } from '../../src/components/MaterialRipple';
import { SearchOption, SearchSelectModal } from '../../src/components/SearchSelectModal';
import { PostCardSkeleton } from '../../src/components/Skeleton';
import { calculatorsApi, communityApi, profileApi } from '../../src/services/apiServices';
import { useAuthStore } from '../../src/store/useAuthStore';
import { PostItem, useCommunityStore } from '../../src/store/useCommunityStore';
import { useModerationStore } from '../../src/store/useModerationStore';
import { useNotificationStore } from '../../src/store/useNotificationStore';
import { useRigStore } from '../../src/store/useRigStore';
import { useSquadStore } from '../../src/store/useSquadStore';
import { useThemeStore } from '../../src/store/useThemeStore';
import { playNotificationSound } from '../../src/utils/notificationSound';
import {
  BenchmarkReport,
  CommunityPost,
  PresetAvatar,
  UserPortalOverview,
} from '../../src/types';

const WEB_CATEGORIES = [
  { id: 'all', label: 'All Intel', icon: 'apps-outline' as const },
  { id: 'game-thread', label: 'Game Discussions', icon: 'game-controller-outline' as const },
  { id: 'performance', label: 'FPS & Performance', icon: 'speedometer-outline' as const },
  { id: 'stutter-fix', label: 'Shader Stutter Fix', icon: 'construct-outline' as const },
  { id: 'optimal-settings', label: 'Optimal Settings', icon: 'options-outline' as const },
  { id: 'mods', label: 'Engine INI / Mods', icon: 'code-slash-outline' as const },
];

const SORT_OPTIONS = [
  { id: 'hot', label: 'Hot', icon: 'flame' as const },
  { id: 'top', label: 'Top', icon: 'flash' as const },
  { id: 'new', label: 'Newest', icon: 'time-outline' as const },
] as const;

export default function CommunityAndProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, mode, toggleTheme } = useThemeStore();

  const {
    activeSegment,
    setActiveSegment,
    posts,
    boards,
    leaderboard,
    activePostDetail,
    isLoadingPosts,
    isLoadingPostDetail,
    fetchPosts,
    fetchBoards,
    fetchLeaderboard,
    openPostDetail,
    closePostDetail,
    addCommentToActivePost,
    voteCommentOnActivePost,
    votePost,
    markHelpful,
    toggleBookmark,
  } = useCommunityStore();

  const {
    blockedUsers,
    reportedKeys,
    hydrateModeration,
    blockUser,
    reportContent,
  } = useModerationStore();

  const {
    soundEnabled,
    toggleSound,
    unreadCount,
    setDrawerOpen,
  } = useNotificationStore();

  const [selectedBoard, setSelectedBoard] = useState('ALL');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedSort, setSelectedSort] = useState<'hot' | 'top' | 'new'>('hot');
  const [feedSearch, setFeedSearch] = useState('');
  const [commsSearch, setCommsSearch] = useState('');

  // Thread Comment Composer State
  const [commentInput, setCommentInput] = useState('');
  const [replyingToComment, setReplyingToComment] = useState<{ id: number; username: string } | null>(null);
  const [isSendingComment, setIsSendingComment] = useState(false);
  const [isSubscribedThread, setIsSubscribedThread] = useState(false);

  // Auth form state inside Profile tab
  const [authMode, setAuthMode] = useState<'LOGIN' | 'REGISTER'>('LOGIN');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [usernameInput, setUsernameInput] = useState('');
  const [gamertagInput, setGamertagInput] = useState('');
  const [discordInput, setDiscordInput] = useState('');

  // User Portal / Profile Web Parity State
  const [profileSubTab, setProfileSubTab] = useState<'RIG' | 'SUBSCRIBED' | 'CONTENT'>('RIG');
  const [portalOverview, setPortalOverview] = useState<UserPortalOverview | null>(null);
  const [presetAvatars, setPresetAvatars] = useState<PresetAvatar[]>([]);
  const [subscribedThreads, setSubscribedThreads] = useState<CommunityPost[]>([]);
  const [myBenchmarks, setMyBenchmarks] = useState<BenchmarkReport[]>([]);
  const [myDiscussions, setMyDiscussions] = useState<CommunityPost[]>([]);
  const [isLoadingProfileData, setIsLoadingProfileData] = useState(false);
  const {
    cpu: savedCpu,
    gpu: savedGpu,
    ramGb: savedRamGb,
    displayResolution: savedResolution,
    refreshRateHz: savedRefreshHz,
    hydrateRig,
    saveRig,
  } = useRigStore();
  const [editingRig, setEditingRig] = useState(false);
  const [rigGpuInput, setRigGpuInput] = useState('');
  const [rigCpuInput, setRigCpuInput] = useState('');
  const [rigRamInput, setRigRamInput] = useState('16');
  const [rigResInput, setRigResInput] = useState('1920x1080');
  const [rigHzInput, setRigHzInput] = useState('144');
  const [rigSearchType, setRigSearchType] = useState<'cpu' | 'gpu' | null>(null);

  const {
    user,
    guestGamertag,
    guestDiscordTag,
    isAuthenticated,
    isLoading: isAuthLoading,
    login,
    register,
    logout,
    setGuestCredentials,
    requireAuth,
    refreshMe,
  } = useAuthStore();

  const { rooms, playmates, fetchRooms, fetchPlaymates } = useSquadStore();

  const reloadFeed = useCallback(
    (board = selectedBoard, sort = selectedSort, category = selectedCategory, search = feedSearch) => {
      fetchPosts(board === 'ALL' ? undefined : board, sort, category, search);
    },
    [fetchPosts, selectedBoard, selectedSort, selectedCategory, feedSearch]
  );

  useEffect(() => {
    fetchBoards();
    fetchPosts();
    fetchLeaderboard();
    fetchRooms();
    fetchPlaymates();
  }, [fetchBoards, fetchPosts, fetchLeaderboard, fetchRooms, fetchPlaymates]);

  useEffect(() => {
    hydrateRig();
    hydrateModeration();
  }, [hydrateRig, hydrateModeration]);

  useEffect(() => {
    setRigGpuInput(savedGpu);
    setRigCpuInput(savedCpu);
    setRigRamInput(String(savedRamGb));
    setRigResInput(savedResolution);
    setRigHzInput(String(savedRefreshHz));
  }, [savedGpu, savedCpu, savedRamGb, savedResolution, savedRefreshHz]);

  useEffect(() => {
    setGamertagInput(guestGamertag);
    setDiscordInput(guestDiscordTag);
  }, [guestGamertag, guestDiscordTag]);

  const loadPortalData = useCallback(async () => {
    setIsLoadingProfileData(true);
    try {
      const avatars = await profileApi.listAvatars();
      if (avatars.length > 0) setPresetAvatars(avatars);
      if (isAuthenticated) {
        const [ov, subs, benches, discs] = await Promise.all([
          profileApi.getOverview(),
          profileApi.getSubscribedThreads(),
          profileApi.getMyBenchmarks(),
          profileApi.getMyDiscussions(),
        ]);
        if (ov) {
          setPortalOverview(ov);
          if (ov.rig?.cpu || ov.rig?.gpu) {
            saveRig({
              cpu: ov.rig.cpu,
              gpu: ov.rig.gpu,
              ramGb: ov.rig.ramGb,
              displayResolution: ov.rig.displayResolution,
              refreshRateHz: ov.rig.refreshRateHz,
            });
          }
        }
        setSubscribedThreads(subs);
        setMyBenchmarks(benches);
        setMyDiscussions(discs);
      }
    } catch {
      // Ignore silent errors
    } finally {
      setIsLoadingProfileData(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (activeSegment === 'PROFILE') {
      loadPortalData();
    }
  }, [activeSegment, isAuthenticated, loadPortalData]);

  const handleSelectBoard = (boardSlug: string) => {
    setSelectedBoard(boardSlug);
    reloadFeed(boardSlug, selectedSort, selectedCategory, feedSearch);
  };

  const handleSelectCategory = (catId: string) => {
    setSelectedCategory(catId);
    reloadFeed(selectedBoard, selectedSort, catId, feedSearch);
  };

  const handleSelectSort = (sortId: 'hot' | 'top' | 'new') => {
    setSelectedSort(sortId);
    reloadFeed(selectedBoard, sortId, selectedCategory, feedSearch);
  };

  const handleSearchSubmit = () => {
    reloadFeed(selectedBoard, selectedSort, selectedCategory, feedSearch);
  };

  const handleCreatePostPress = () => {
    requireAuth('Sign in to publish a community post or guide.', () => {
      router.push('/posts/create');
    });
  };

  const handleVote = (postId: number, delta: 1 | -1) => {
    requireAuth('Sign in to vote on community posts.', () => {
      votePost(postId, delta);
    });
  };

  const handleCommentVote = (commentId: number, delta: 1 | -1) => {
    requireAuth('Sign in to vote on community posts.', () => {
      voteCommentOnActivePost(commentId, delta);
    });
  };

  const handleHelpful = (postId: number) => {
    requireAuth('Sign in to mark community posts as useful.', () => {
      markHelpful(postId);
    });
  };

  const handleToggleBookmark = (postId: number) => {
    toggleBookmark(postId);
  };

  const handleOpenThread = (item: PostItem) => {
    setIsSubscribedThread(false);
    openPostDetail(item);
  };

  const handleSendComment = () => {
    const trimmed = commentInput.trim();
    if (!trimmed) return;
    requireAuth('Sign in to reply to this discussion thread.', async () => {
      try {
        setIsSendingComment(true);
        await addCommentToActivePost(trimmed, replyingToComment?.id);
        setCommentInput('');
        setReplyingToComment(null);
      } catch (e: any) {
        Alert.alert(
          'Could Not Post Reply',
          e?.response?.data?.message || e?.message || 'Please check your connection and try again.'
        );
      } finally {
        setIsSendingComment(false);
      }
    });
  };

  const handleToggleSubscribe = () => {
    if (!activePostDetail) return;
    requireAuth('Sign in to follow this discussion thread.', async () => {
      try {
        const res = await communityApi.toggleSubscription(activePostDetail.post.id);
        setIsSubscribedThread(res.subscribed);
        playNotificationSound('vote');
      } catch {
        setIsSubscribedThread(!isSubscribedThread);
      }
    });
  };

  const handleSelectAvatar = async (avatarUrl: string) => {
    requireAuth('Sign in to customize your gamer avatar.', async () => {
      const ok = await profileApi.updateAvatar(avatarUrl);
      if (ok) {
        playNotificationSound('reward');
        await refreshMe();
        await loadPortalData();
        Alert.alert('Avatar Updated! âš¡', 'Your new gamer avatar is now live across GamerBase.');
      }
    });
  };

  const handleAuthSubmit = async () => {
    if (!emailInput.trim() || !passwordInput.trim()) {
      Alert.alert('Missing Details', 'Please enter your email and password.');
      return;
    }
    try {
      if (authMode === 'LOGIN') {
        await login(emailInput.trim(), passwordInput);
        playNotificationSound('reward');
        Alert.alert('Signed In! ðŸŸ¢', 'Welcome back to GamerBase.');
      } else {
        if (!usernameInput.trim()) {
          Alert.alert('Username Required', 'Please choose a gamer username.');
          return;
        }
        await register(usernameInput.trim(), emailInput.trim(), passwordInput);
        playNotificationSound('reward');
        Alert.alert('Account Created! ðŸŽ‰', 'Your GamerBase profile is now active.');
      }
      setEmailInput('');
      setPasswordInput('');
      setUsernameInput('');
    } catch (e: any) {
      Alert.alert(
        'Sign In Failed',
        e?.response?.data?.message || e?.message || 'Please check your credentials and try again.'
      );
    }
  };

  const handleSaveGuestTag = async () => {
    if (!gamertagInput.trim()) return;
    await setGuestCredentials(gamertagInput.trim(), discordInput.trim());
    playNotificationSound('vote');
    Alert.alert('Guest Nickname Saved', `Your guest display name is now ${gamertagInput.trim()}`);
  };

  const filteredRoomsForComms = rooms.filter(
    (r) =>
      !commsSearch.trim() ||
      r.title.toLowerCase().includes(commsSearch.toLowerCase()) ||
      r.gameTitle.toLowerCase().includes(commsSearch.toLowerCase()) ||
      r.hostUsername.toLowerCase().includes(commsSearch.toLowerCase())
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Material UI 3-Segment Switcher */}
      <View
        style={[
          styles.segmentBar,
          { backgroundColor: colors.backgroundCard, borderColor: colors.border },
        ]}>
        {/* Segment 1: Feed */}
        <MaterialRipple
          style={[styles.segmentBtn, activeSegment === 'FEED' && styles.segmentBtnActive]}
          onPress={() => setActiveSegment('FEED')}>
          {activeSegment === 'FEED' && (
            <LinearGradient
              colors={THEME.gradients.primary}
              style={StyleSheet.absoluteFill}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            />
          )}
          <Ionicons
            name="flame-outline"
            size={15}
            color={activeSegment === 'FEED' ? '#FFFFFF' : colors.textSecondary}
          />
          <Text
            numberOfLines={1}
            style={[
              styles.segmentText,
              { color: colors.textSecondary },
              activeSegment === 'FEED' && styles.segmentTextActive,
            ]}>
            Community ({posts.length})
          </Text>
        </MaterialRipple>

        {/* Segment 2: Squad Live Chat Rooms */}
        <MaterialRipple
          style={[styles.segmentBtn, activeSegment === 'COMMS' && styles.segmentBtnActive]}
          onPress={() => setActiveSegment('COMMS')}>
          {activeSegment === 'COMMS' && (
            <LinearGradient
              colors={THEME.gradients.primary}
              style={StyleSheet.absoluteFill}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            />
          )}
          <View style={styles.segmentCommsIconWrap}>
            <Ionicons
              name="chatbubbles-outline"
              size={15}
              color={activeSegment === 'COMMS' ? '#FFFFFF' : colors.textSecondary}
            />
            <View style={styles.commsGreenDot} />
          </View>
          <Text
            numberOfLines={1}
            style={[
              styles.segmentText,
              { color: colors.textSecondary },
              activeSegment === 'COMMS' && styles.segmentTextActive,
            ]}>
            Live Chat ({rooms.length})
          </Text>
        </MaterialRipple>

        {/* Segment 3: My Profile */}
        <MaterialRipple
          style={[styles.segmentBtn, activeSegment === 'PROFILE' && styles.segmentBtnActive]}
          onPress={() => setActiveSegment('PROFILE')}>
          {activeSegment === 'PROFILE' && (
            <LinearGradient
              colors={THEME.gradients.primary}
              style={StyleSheet.absoluteFill}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            />
          )}
          <Ionicons
            name="person-outline"
            size={15}
            color={activeSegment === 'PROFILE' ? '#FFFFFF' : colors.textSecondary}
          />
          <Text
            numberOfLines={1}
            style={[
              styles.segmentText,
              { color: colors.textSecondary },
              activeSegment === 'PROFILE' && styles.segmentTextActive,
            ]}>
            {isAuthenticated ? 'My Profile' : 'Profile'}
          </Text>
        </MaterialRipple>
      </View>

      {/* 1. COMMUNITY FEED VIEW */}
      {activeSegment === 'FEED' && (
        <View style={styles.feedContainer}>
          <FlatList
            data={
              isLoadingPosts && posts.length === 0
                ? []
                : posts.filter(
                    (p) =>
                      !blockedUsers.includes((p.author?.username || '').trim().toLowerCase()) &&
                      !reportedKeys.includes(`post:${p.id}`)
                  )
            }
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={styles.postsList}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={isLoadingPosts && posts.length > 0}
                onRefresh={() => {
                  reloadFeed();
                  fetchLeaderboard();
                }}
                tintColor="#00A76F"
                colors={['#00A76F']}
              />
            }
            ListHeaderComponent={
              <View>
                {/* Top Stories / Active Playmates & Squad Leaders */}
                <View style={styles.storiesSection}>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.storiesList}>
                    {/* Add Post Story Button */}
                    <MaterialRipple
                      style={styles.addStoryItem}
                      onPress={handleCreatePostPress}>
                      <View style={styles.addStoryCircle}>
                        <Ionicons name="add" size={24} color="#00A76F" />
                      </View>
                      <Text style={[styles.addStoryText, { color: colors.textSecondary }]}>
                        New Post
                      </Text>
                    </MaterialRipple>

                    {/* Active Playmates & Room Creators Story Rings */}
                    {playmates.map((pm) => (
                      <MaterialRipple
                        key={`pm-${pm.id}`}
                        style={styles.storyItem}
                        onPress={() =>
                          Alert.alert(
                            pm.displayName,
                            `Games: ${(pm.favoriteGames || []).join(', ')} • Discord: ${pm.discordTag || 'Ready'}`
                          )
                        }>
                        <LinearGradient
                          colors={THEME.gradients.storyRing}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 1 }}
                          style={styles.storyGradientRing}>
                          <View
                            style={[
                              styles.storyAvatarInside,
                              { backgroundColor: colors.backgroundCard },
                            ]}>
                            <Text style={[styles.storyAvatarText, { color: colors.text }]}>
                              {pm.displayName.slice(0, 2).toUpperCase()}
                            </Text>
                          </View>
                        </LinearGradient>
                        <View style={styles.liveIndicator}>
                          <Text style={styles.liveText}>LFG</Text>
                        </View>
                        <Text
                          style={[styles.storyUsername, { color: colors.textSecondary }]}
                          numberOfLines={1}>
                          {pm.displayName}
                        </Text>
                      </MaterialRipple>
                    ))}

                    {rooms.map((rm) => (
                      <MaterialRipple
                        key={`rm-${rm.id}`}
                        style={styles.storyItem}
                        onPress={() => router.push(`/squad/${rm.id}`)}>
                        <LinearGradient
                          colors={THEME.gradients.storyRing}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 1 }}
                          style={styles.storyGradientRing}>
                          <View
                            style={[
                              styles.storyAvatarInside,
                              { backgroundColor: colors.backgroundCard },
                            ]}>
                            <Text style={[styles.storyAvatarText, { color: colors.text }]}>
                              {rm.hostUsername.slice(0, 2).toUpperCase()}
                            </Text>
                          </View>
                        </LinearGradient>
                        <View style={[styles.liveIndicator, { backgroundColor: '#00A76F' }]}>
                          <Text style={styles.liveText}>CHAT</Text>
                        </View>
                        <Text
                          style={[styles.storyUsername, { color: colors.textSecondary }]}
                          numberOfLines={1}>
                          {rm.hostUsername}
                        </Text>
                      </MaterialRipple>
                    ))}
                  </ScrollView>
                </View>

                {/* Quick Post Prompt Bar */}
                <View style={styles.quickComposerWrapper}>
                  <MaterialRipple
                    style={[
                      styles.quickComposerBar,
                      { backgroundColor: colors.backgroundCard, borderColor: colors.border },
                    ]}
                    rippleColor="rgba(0, 167, 111, 0.25)"
                    onPress={handleCreatePostPress}>
                    <View style={styles.composerAvatar}>
                      <Text style={styles.composerAvatarText}>
                        {(user?.username || guestGamertag || 'G').slice(0, 2).toUpperCase()}
                      </Text>
                    </View>
                    <Text
                      style={[styles.composerText, { color: colors.textMuted }]}
                      numberOfLines={1}>
                      Share a PC build, FPS tip, or squad guide...
                    </Text>
                    <LinearGradient
                      colors={THEME.gradients.primary}
                      style={styles.composerIconBtn}>
                      <Ionicons name="pencil" size={14} color="#FFFFFF" />
                    </LinearGradient>
                  </MaterialRipple>
                </View>

                {/* Search & Sort Controls (Web Parity) */}
                <View style={styles.searchSortWrapper}>
                  <View
                    style={[
                      styles.feedSearchBox,
                      { backgroundColor: colors.backgroundCard, borderColor: colors.border },
                    ]}>
                    <Ionicons name="search" size={15} color={colors.textMuted} />
                    <TextInput
                      style={[styles.feedSearchInput, { color: colors.text }]}
                      placeholder="Search discussions, stutter fixes, INI tweaks..."
                      placeholderTextColor={colors.textMuted}
                      value={feedSearch}
                      onChangeText={setFeedSearch}
                      onSubmitEditing={handleSearchSubmit}
                      returnKeyType="search"
                    />
                    {feedSearch.length > 0 && (
                      <MaterialRipple
                        borderless
                        onPress={() => {
                          setFeedSearch('');
                          reloadFeed(selectedBoard, selectedSort, selectedCategory, '');
                        }}>
                        <Ionicons name="close-circle" size={16} color={colors.textMuted} />
                      </MaterialRipple>
                    )}
                  </View>

                  <View style={styles.sortRow}>
                    <View style={styles.sortTabsGroup}>
                      {SORT_OPTIONS.map((opt) => {
                        const active = selectedSort === opt.id;
                        return (
                          <MaterialRipple
                            key={opt.id}
                            style={[
                              styles.sortPill,
                              {
                                backgroundColor: colors.backgroundCard,
                                borderColor: colors.border,
                              },
                              active && styles.sortPillActive,
                            ]}
                            onPress={() => handleSelectSort(opt.id)}>
                            <Ionicons
                              name={opt.icon}
                              size={13}
                              color={active ? '#FFFFFF' : colors.textSecondary}
                            />
                            <Text
                              style={[
                                styles.sortPillText,
                                { color: colors.textSecondary },
                                active && styles.sortPillTextActive,
                              ]}>
                              {opt.label}
                            </Text>
                          </MaterialRipple>
                        );
                      })}
                    </View>

                    {/* Sound Toggle Quick Pill */}
                    <MaterialRipple
                      style={[
                        styles.soundQuickPill,
                        {
                          backgroundColor: soundEnabled
                            ? 'rgba(0, 167, 111, 0.14)'
                            : colors.backgroundCard,
                          borderColor: soundEnabled ? '#00A76F' : colors.border,
                        },
                      ]}
                      onPress={() => {
                        toggleSound();
                        if (!soundEnabled) {
                          setTimeout(() => playNotificationSound('alert', true), 60);
                        }
                      }}>
                      <Ionicons
                        name={soundEnabled ? 'volume-high' : 'volume-mute'}
                        size={14}
                        color={soundEnabled ? '#00A76F' : colors.textMuted}
                      />
                      <Text
                        style={{
                          fontSize: 10.5,
                          fontWeight: '800',
                          color: soundEnabled ? '#00A76F' : colors.textMuted,
                        }}>
                        {soundEnabled ? 'SFX On' : 'Muted'}
                      </Text>
                    </MaterialRipple>
                  </View>
                </View>

                {/* Web Category Filter Strip */}
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={styles.categoriesScroll}>
                  {WEB_CATEGORIES.map((cat) => {
                    const active = selectedCategory === cat.id;
                    return (
                      <MaterialRipple
                        key={cat.id}
                        style={[
                          styles.categoryChip,
                          { backgroundColor: colors.backgroundCard, borderColor: colors.border },
                          active && styles.categoryChipActive,
                        ]}
                        onPress={() => handleSelectCategory(cat.id)}>
                        <Ionicons
                          name={cat.icon}
                          size={13}
                          color={active ? '#00A76F' : colors.textSecondary}
                        />
                        <Text
                          style={[
                            styles.categoryChipText,
                            { color: colors.textSecondary },
                            active && styles.categoryChipTextActive,
                          ]}>
                          {cat.label}
                        </Text>
                      </MaterialRipple>
                    );
                  })}
                </ScrollView>

                {/* Top Community Contributors Mini Strip */}
                {leaderboard.length > 0 && (
                  <View
                    style={[
                      styles.leaderboardBar,
                      { backgroundColor: colors.backgroundCard, borderColor: colors.border },
                    ]}>
                    <View style={styles.leaderboardHeaderRow}>
                      <Ionicons name="trophy" size={14} color="#FFAB00" />
                      <Text style={[styles.leaderboardTitle, { color: colors.text }]}>
                        TOP CONTRIBUTORS
                      </Text>
                    </View>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                      {leaderboard.slice(0, 6).map((leader, idx) => (
                        <View
                          key={leader.id}
                          style={[
                            styles.leaderPill,
                            { backgroundColor: colors.backgroundElevated },
                          ]}>
                          <Text style={styles.leaderRank}>#{idx + 1}</Text>
                          <Text style={[styles.leaderName, { color: colors.text }]}>
                            {leader.username}
                          </Text>
                          <Text style={styles.leaderKarma}>âš¡ {leader.karma}</Text>
                        </View>
                      ))}
                    </ScrollView>
                  </View>
                )}

                {/* Discussion Boards Selector Pills */}
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={styles.boardsScroll}>
                  <MaterialRipple
                    style={[
                      styles.boardPill,
                      { backgroundColor: colors.backgroundCard, borderColor: colors.border },
                      selectedBoard === 'ALL' && styles.boardPillActive,
                    ]}
                    onPress={() => handleSelectBoard('ALL')}>
                    <Text
                      style={[
                        styles.boardPillText,
                        { color: colors.textSecondary },
                        selectedBoard === 'ALL' && styles.boardPillTextActive,
                      ]}>
                      ðŸ”¥ All Boards ({posts.length})
                    </Text>
                  </MaterialRipple>

                  {boards.map((board) => (
                    <MaterialRipple
                      key={board.slug}
                      style={[
                        styles.boardPill,
                        { backgroundColor: colors.backgroundCard, borderColor: colors.border },
                        selectedBoard === board.slug && styles.boardPillActive,
                      ]}
                      onPress={() => handleSelectBoard(board.slug)}>
                      <Text
                        style={[
                          styles.boardPillText,
                          { color: colors.textSecondary },
                          selectedBoard === board.slug && styles.boardPillTextActive,
                        ]}>
                        {board.name}
                      </Text>
                    </MaterialRipple>
                  ))}
                </ScrollView>

                {isLoadingPosts && posts.length === 0 && (
                  <View style={{ marginTop: 8 }}>
                    <PostCardSkeleton />
                    <PostCardSkeleton />
                    <PostCardSkeleton />
                  </View>
                )}
              </View>
            }
            ListEmptyComponent={
              !isLoadingPosts ? (
                <View style={styles.emptyFeedBox}>
                  <Ionicons name="chatbubbles-outline" size={44} color={colors.textMuted} />
                  <Text style={[styles.emptyFeedTitle, { color: colors.text }]}>
                    No discussions match this filter
                  </Text>
                  <Text style={[styles.emptyFeedSub, { color: colors.textSecondary }]}>
                    Start the conversation by sharing a guide, question, or PC build!
                  </Text>
                  <MaterialRipple
                    style={styles.emptyCreateBtn}
                    onPress={handleCreatePostPress}>
                    <Text style={styles.emptyCreateBtnText}>+ Create First Post</Text>
                  </MaterialRipple>
                </View>
              ) : undefined
            }
            renderItem={({ item, index }) => {
              const isFire = item.userVote === 1;
              const isIce = item.userVote === -1;

              return (
                <Card delay={Math.min(index * 45, 250)} style={styles.postCard} elevated>
                  <MaterialRipple
                    scaleOnPress={false}
                    onPress={() => handleOpenThread(item)}
                    style={{ borderRadius: 12 }}>
                    {/* Post Header (Overflow-Safe) */}
                    <View style={styles.postHeader}>
                      <View
                        style={[
                          styles.authorAvatar,
                          { backgroundColor: colors.backgroundElevated },
                        ]}>
                        <Text style={styles.authorAvatarText}>
                          {item.author.username.slice(0, 2).toUpperCase()}
                        </Text>
                        <View style={styles.onlineDot} />
                      </View>

                      <View style={styles.authorMeta}>
                        <View style={styles.authorNameRow}>
                          <Text
                            style={[styles.authorName, { color: colors.text }]}
                            numberOfLines={1}>
                            {item.author.username}
                          </Text>
                          <Ionicons
                            name="checkmark-circle"
                            size={14}
                            color={THEME.colors.primary}
                          />
                          <Text
                            style={[styles.authorKarma, { color: colors.textMuted }]}
                            numberOfLines={1}>
                            • {item.author.karma} Karma
                          </Text>
                        </View>
                        <Text
                          style={[styles.postDate, { color: colors.textMuted }]}
                          numberOfLines={1}>
                          {item.createdAt} • {item.boardName}
                        </Text>
                      </View>
                    </View>

                    {/* Tag Row (Wrapped cleanly so long tags never overflow) */}
                    <View style={styles.tagsWrapRow}>
                      {item.gameTag ? (
                        <View style={styles.tagChipEmerald}>
                          <Ionicons name="pricetag-outline" size={11} color="#00A76F" />
                          <Text style={styles.tagChipEmeraldText} numberOfLines={1}>
                            {item.gameTag}
                          </Text>
                        </View>
                      ) : null}
                      {item.category ? (
                        <View
                          style={[
                            styles.tagChipMuted,
                            { backgroundColor: colors.backgroundElevated, borderColor: colors.border },
                          ]}>
                          <Text
                            style={[styles.tagChipMutedText, { color: colors.textSecondary }]}
                            numberOfLines={1}>
                            {item.category.toUpperCase()}
                          </Text>
                        </View>
                      ) : null}
                    </View>

                    {/* Post Content */}
                    <Text style={[styles.postTitle, { color: colors.text }]}>{item.title}</Text>
                    <Text
                      style={[styles.postSnippet, { color: colors.textSecondary }]}
                      numberOfLines={4}>
                      {item.body}
                    </Text>
                  </MaterialRipple>

                  {/* Fire & Ice Interactive Action Bar (Overflow-Safe with flexWrap) */}
                  <View style={[styles.actionBar, { borderTopColor: colors.border }]}>
                    <View style={styles.actionLeft}>
                      {/* Fire + Heat Score + Ice Unified Control (Vector Icons, No Words) */}
                      <View
                        style={[
                          styles.fireIceCluster,
                          { backgroundColor: colors.backgroundElevated, borderColor: colors.border },
                          isFire && styles.fireClusterBorder,
                          isIce && styles.iceClusterBorder,
                        ]}>
                        {/* Fire Upvote Button */}
                        <MaterialRipple
                          style={[styles.fireIceBtn, isFire && styles.fireBtnActive]}
                          rippleColor="rgba(255, 87, 34, 0.35)"
                          onPress={() => handleVote(item.id, 1)}>
                          <Ionicons
                            name={isFire ? 'flame' : 'flame-outline'}
                            size={18}
                            color={isFire ? '#FF5722' : colors.textSecondary}
                          />
                        </MaterialRipple>

                        {/* Heat Score */}
                        <View style={styles.heatScoreBox}>
                          <Text
                            style={[
                              styles.heatScoreText,
                              {
                                color: isFire
                                  ? '#FF5722'
                                  : isIce
                                    ? '#00B8D9'
                                    : colors.text,
                              },
                            ]}>
                            {item.votesCount > 0 ? `+${item.votesCount}` : item.votesCount}
                          </Text>
                        </View>

                        {/* Ice Downvote Button */}
                        <MaterialRipple
                          style={[styles.fireIceBtn, isIce && styles.iceBtnActive]}
                          rippleColor="rgba(0, 240, 255, 0.35)"
                          onPress={() => handleVote(item.id, -1)}>
                          <Ionicons
                            name={isIce ? 'snow' : 'snow-outline'}
                            size={16}
                            color={isIce ? '#00B8D9' : colors.textSecondary}
                          />
                        </MaterialRipple>
                      </View>

                      {/* Useful Reaction Button */}
                      <MaterialRipple
                        style={[
                          styles.votePill,
                          { backgroundColor: colors.backgroundElevated, borderColor: colors.border },
                          item.isHelpfulMarked && styles.votePillActive,
                        ]}
                        onPress={() => handleHelpful(item.id)}>
                        <Ionicons
                          name={item.isHelpfulMarked ? 'bulb' : 'bulb-outline'}
                          size={14}
                          color={item.isHelpfulMarked ? '#00A76F' : colors.textSecondary}
                        />
                        <Text
                          style={[
                            styles.actionBtnText,
                            { color: item.isHelpfulMarked ? '#00A76F' : colors.textSecondary },
                          ]}>
                          Useful
                          {item.helpfulReactionsCount ? ` (${item.helpfulReactionsCount})` : ''}
                        </Text>
                      </MaterialRipple>

                      {/* Open Comments Button */}
                      <MaterialRipple
                        style={[
                          styles.votePill,
                          { backgroundColor: colors.backgroundElevated, borderColor: colors.border },
                        ]}
                        onPress={() => handleOpenThread(item)}>
                        <Ionicons
                          name="chatbubble-outline"
                          size={13}
                          color={colors.textSecondary}
                        />
                        <Text style={[styles.actionBtnText, { color: colors.textSecondary }]}>
                          {item.commentsCount}
                        </Text>
                      </MaterialRipple>
                    </View>

                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      {/* Report / Block User Moderation Button */}
                      <MaterialRipple
                        style={styles.bookmarkBtn}
                        borderless
                        onPress={() => {
                          const authorName = item.author?.username || 'GamerBase Member';
                          Alert.alert(
                            'Moderate Content',
                            `Manage post by ${authorName}:`,
                            [
                              {
                                text: 'Report Spam / Abuse',
                                onPress: async () => {
                                  await reportContent('post', item.id, 'spam_abuse');
                                  Alert.alert('Report Submitted', 'This post has been hidden and flagged for moderation.');
                                },
                              },
                              {
                                text: 'Report Inappropriate Content',
                                onPress: async () => {
                                  await reportContent('post', item.id, 'inappropriate');
                                  Alert.alert('Report Submitted', 'This post has been hidden and flagged for moderation.');
                                },
                              },
                              {
                                text: `Block ${authorName}`,
                                style: 'destructive',
                                onPress: async () => {
                                  await blockUser(authorName);
                                  Alert.alert('User Blocked', `Posts from ${authorName} will be hidden.`);
                                },
                              },
                              { text: 'Cancel', style: 'cancel' },
                            ]
                          );
                        }}>
                        <Ionicons name="flag-outline" size={16} color={colors.textMuted} />
                      </MaterialRipple>

                      {/* Bookmark Button */}
                      <MaterialRipple
                        style={styles.bookmarkBtn}
                        borderless
                        onPress={() => handleToggleBookmark(item.id)}>
                        <Ionicons
                          name={item.isBookmarked ? 'bookmark' : 'bookmark-outline'}
                          size={18}
                          color={item.isBookmarked ? '#00A76F' : colors.textMuted}
                        />
                      </MaterialRipple>
                    </View>
                  </View>
                </Card>
              );
            }}
          />
        </View>
      )}

      {/* 2. LIVE SQUAD CHAT ROOMS VIEW (Pure Text Chat â€” No Video/Audio Calls or Voice Notes) */}
      {activeSegment === 'COMMS' && (
        <ScrollView style={styles.commsContainer} contentContainerStyle={styles.commsContent}>
          {/* Search Live Lobbies */}
          <View
            style={[
              styles.commsSearchBar,
              { backgroundColor: colors.backgroundCard, borderColor: colors.border },
            ]}>
            <Ionicons name="search" size={16} color={colors.textMuted} />
            <TextInput
              style={[styles.commsSearchInput, { color: colors.text }]}
              placeholder="Search active squad live chat rooms..."
              placeholderTextColor={colors.textMuted}
              value={commsSearch}
              onChangeText={setCommsSearch}
            />
          </View>

          <View style={styles.commsSectionHeader}>
            <Text style={styles.commsSectionTitle}>ACTIVE SQUAD LIVE CHAT ROOMS</Text>
            <Badge label="LIVE TEXT CHAT" variant="green" />
          </View>

          {filteredRoomsForComms.map((room) => {
            const filled = room.slots.filter((s) => s.isFilled).length;
            const lastMsg =
              room.messages && room.messages.length > 0
                ? room.messages[room.messages.length - 1]
                : null;
            return (
              <Card key={room.id} style={styles.chatThreadCard}>
                <MaterialRipple
                  scaleOnPress={false}
                  onPress={() => router.push(`/squad/${room.id}`)}>
                  <View style={styles.chatThreadContent}>
                    <View style={styles.chatAvatarWrapper}>
                      <LinearGradient
                        colors={THEME.gradients.storyRing}
                        style={styles.chatCallRing}>
                        <View
                          style={[
                            styles.chatAvatarInner,
                            { backgroundColor: colors.backgroundCard },
                          ]}>
                          <Text style={styles.chatAvatarText}>
                            {room.hostUsername.slice(0, 2).toUpperCase()}
                          </Text>
                        </View>
                      </LinearGradient>
                    </View>

                    <View style={styles.chatTextInfo}>
                      <View style={styles.chatNameRow}>
                        <Text style={[styles.chatName, { color: colors.text }]} numberOfLines={1}>
                          {room.title}
                        </Text>
                        <Text style={[styles.chatTime, { color: colors.textMuted }]}>
                          {filled}/{room.maxSlots} Slots
                        </Text>
                      </View>
                      <Text style={styles.chatGameStatus} numberOfLines={1}>
                        {room.gameTitle} • Host: {room.hostUsername} ({room.region})
                      </Text>
                      <Text
                        style={[styles.chatLastMsg, { color: colors.textSecondary }]}
                        numberOfLines={1}>
                        {lastMsg
                          ? `${lastMsg.senderName}: ${lastMsg.message}`
                          : 'Tap to enter squad live chat & claim slot'}
                      </Text>
                    </View>

                    <View style={styles.chatActionsCol}>
                      <View style={styles.joinChatPill}>
                        <Ionicons name="chatbubble-ellipses" size={14} color="#04180F" />
                        <Text style={styles.joinChatPillText}>Chat</Text>
                      </View>
                    </View>
                  </View>
                </MaterialRipple>
              </Card>
            );
          })}
        </ScrollView>
      )}

      {/* 3. GAMER PROFILE, RIG RADAR, AVATAR PICKER & SETTINGS VIEW */}
      {activeSegment === 'PROFILE' && (
        <ScrollView style={styles.profileContainer} contentContainerStyle={styles.profileContent}>
          {/* Gamer Card with Material Gradient */}
          <Card style={styles.gamerCard} highlight gradient>
            <View style={styles.gamerCardHeader}>
              <LinearGradient
                colors={THEME.gradients.storyRing}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.avatarGradientRing}>
                <View
                  style={[
                    styles.avatarCircleInside,
                    { backgroundColor: colors.backgroundCard },
                  ]}>
                  {user?.avatarUrl ? (
                    <Image
                      source={{ uri: user.avatarUrl }}
                      style={{ width: 52, height: 52, borderRadius: 26 }}
                    />
                  ) : (
                    <Ionicons name="game-controller" size={28} color="#00A76F" />
                  )}
                </View>
              </LinearGradient>

              <View style={styles.gamerMeta}>
                <Text
                  style={[styles.gamerUsername, { color: colors.text }]}
                  numberOfLines={1}>
                  {user?.username || guestGamertag}
                </Text>
                <View style={styles.gamerBadgeRow}>
                  <Badge
                    label={isAuthenticated ? 'VERIFIED MEMBER' : 'GUEST MODE'}
                    variant={isAuthenticated ? 'green' : 'amber'}
                  />
                  {user?.karma !== undefined && (
                    <Badge label={`${user.karma} KARMA`} variant="emerald" />
                  )}
                </View>
              </View>

              {isAuthenticated && (
                <View style={{ gap: 6, alignItems: 'flex-end' }}>
                  <MaterialRipple
                    style={styles.logoutPill}
                    onPress={() => {
                      logout();
                      Alert.alert('Signed Out', 'You are now browsing in Guest Mode.');
                    }}>
                    <Ionicons name="log-out-outline" size={15} color="#FF5630" />
                    <Text style={styles.logoutText}>Sign Out</Text>
                  </MaterialRipple>
                  <MaterialRipple
                    style={styles.deleteAccountPill}
                    onPress={() => {
                      Alert.alert(
                        'Delete Account & Data',
                        'This will sign you out, clear your local rig/watchlist cache, and open our account deletion request portal.',
                        [
                          { text: 'Cancel', style: 'cancel' },
                          {
                            text: 'Delete Account',
                            style: 'destructive',
                            onPress: async () => {
                              try {
                                await logout();
                                await AsyncStorage.multiRemove([
                                  '@gamerbase_my_pc_rig',
                                  '@gamerbase_watchlist_v1',
                                  '@gamerbase_moderation',
                                ]);
                              } catch {}
                              Linking.openURL(
                                'https://gamerbase.co/contact-us?subject=Account%20Deletion%20Request'
                              ).catch(() => {});
                            },
                          },
                        ]
                      );
                    }}>
                    <Ionicons name="trash-outline" size={13} color="#FF5630" />
                    <Text style={styles.deleteAccountText}>Delete Account</Text>
                  </MaterialRipple>
                </View>
              )}
            </View>

            {/* Appearance / Theme Switcher Row */}
            <View
              style={[
                styles.themeRow,
                { backgroundColor: colors.backgroundElevated, borderColor: colors.border },
              ]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                <Ionicons
                  name={mode === 'dark' ? 'moon' : 'sunny'}
                  size={20}
                  color={mode === 'dark' ? '#00A76F' : '#FFAB00'}
                />
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800' }}>
                    {mode === 'dark' ? 'Dark Emerald Theme' : 'Light Material Theme'}
                  </Text>
                  <Text style={{ color: colors.textSecondary, fontSize: 11 }}>
                    App-wide Material UI appearance
                  </Text>
                </View>
              </View>

              <MaterialRipple style={styles.themeToggleBtn} onPress={toggleTheme}>
                <Text style={styles.themeToggleBtnText}>Switch Theme</Text>
              </MaterialRipple>
            </View>

            {/* Notification Sound & Live Alerts Row */}
            <View
              style={[
                styles.themeRow,
                {
                  backgroundColor: colors.backgroundElevated,
                  borderColor: colors.border,
                  marginTop: 8,
                },
              ]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                <Ionicons
                  name={soundEnabled ? 'volume-high' : 'volume-mute'}
                  size={20}
                  color={soundEnabled ? '#00A76F' : colors.textMuted}
                />
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800' }}>
                    Notification Sound & Alerts
                  </Text>
                  <Text style={{ color: colors.textSecondary, fontSize: 11 }}>
                    {soundEnabled
                      ? 'Synthesized chime active for live broadcasts'
                      : 'Notification sound muted'}
                  </Text>
                </View>
              </View>

              <View style={{ flexDirection: 'row', gap: 6 }}>
                <MaterialRipple
                  style={[
                    styles.soundTestBtn,
                    { borderColor: colors.border, backgroundColor: colors.backgroundCard },
                  ]}
                  onPress={() => playNotificationSound('alert', true)}>
                  <Ionicons name="musical-notes-outline" size={13} color="#00A76F" />
                  <Text style={{ color: '#00A76F', fontSize: 11, fontWeight: '800' }}>Test</Text>
                </MaterialRipple>

                <MaterialRipple
                  style={[
                    styles.themeToggleBtn,
                    !soundEnabled && { backgroundColor: 'rgba(145, 158, 171, 0.25)' },
                  ]}
                  onPress={() => {
                    toggleSound();
                    if (!soundEnabled) {
                      setTimeout(() => playNotificationSound('alert', true), 60);
                    }
                  }}>
                  <Text
                    style={[
                      styles.themeToggleBtnText,
                      !soundEnabled && { color: colors.text },
                    ]}>
                    {soundEnabled ? 'Sound ON' : 'Muted'}
                  </Text>
                </MaterialRipple>
              </View>
            </View>

            {/* App Overview, Privacy Policy & Support Shortcut */}
            <MaterialRipple
              style={[
                styles.themeRow,
                {
                  backgroundColor: colors.backgroundElevated,
                  borderColor: colors.border,
                  marginTop: 8,
                },
              ]}
              onPress={() => router.push('/modal')}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                <Ionicons name="shield-checkmark-outline" size={20} color="#00A76F" />
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800' }}>
                    Overview, Privacy & Support
                  </Text>
                  <Text style={{ color: colors.textSecondary, fontSize: 11 }}>
                    Privacy policy, terms of service & account support
                  </Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
            </MaterialRipple>

            {/* Open Live Notifications Inbox Button */}
            <MaterialRipple
              style={[
                styles.inboxShortcutBtn,
                { backgroundColor: 'rgba(0, 167, 111, 0.12)', borderColor: 'rgba(0, 167, 111, 0.35)' },
              ]}
              onPress={() => setDrawerOpen(true)}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Ionicons name="notifications" size={16} color="#00A76F" />
                <Text style={{ color: colors.text, fontSize: 12.5, fontWeight: '800' }}>
                  Open Live Notifications Center
                </Text>
              </View>
              <Badge
                label={unreadCount > 0 ? `${unreadCount} NEW` : 'VIEW ALL'}
                variant={unreadCount > 0 ? 'crimson' : 'emerald'}
              />
            </MaterialRipple>
          </Card>

          {/* Account Login / Register OR Guest Nickname Editor */}
          {!isAuthenticated ? (
            <>
              <Text style={styles.hudSectionTitle}>ACCOUNT SIGN IN & REGISTRATION</Text>
              <Card style={styles.rigCard}>
                <View style={styles.authTabsRow}>
                  <MaterialRipple
                    style={[
                      styles.authTabBtn,
                      authMode === 'LOGIN' && styles.authTabBtnActive,
                    ]}
                    onPress={() => setAuthMode('LOGIN')}>
                    <Text
                      style={[
                        styles.authTabText,
                        { color: colors.textSecondary },
                        authMode === 'LOGIN' && styles.authTabTextActive,
                      ]}>
                      Sign In
                    </Text>
                  </MaterialRipple>
                  <MaterialRipple
                    style={[
                      styles.authTabBtn,
                      authMode === 'REGISTER' && styles.authTabBtnActive,
                    ]}
                    onPress={() => setAuthMode('REGISTER')}>
                    <Text
                      style={[
                        styles.authTabText,
                        { color: colors.textSecondary },
                        authMode === 'REGISTER' && styles.authTabTextActive,
                      ]}>
                      Create Account
                    </Text>
                  </MaterialRipple>
                </View>

                {authMode === 'REGISTER' && (
                  <TextInput
                    style={[
                      styles.authInput,
                      {
                        backgroundColor: colors.backgroundElevated,
                        borderColor: colors.border,
                        color: colors.text,
                      },
                    ]}
                    placeholder="Gamer Username (e.g. ViperMain)"
                    placeholderTextColor={colors.textMuted}
                    value={usernameInput}
                    onChangeText={setUsernameInput}
                    autoCapitalize="none"
                  />
                )}

                <TextInput
                  style={[
                    styles.authInput,
                    {
                      backgroundColor: colors.backgroundElevated,
                      borderColor: colors.border,
                      color: colors.text,
                    },
                  ]}
                  placeholder="Email Address"
                  placeholderTextColor={colors.textMuted}
                  value={emailInput}
                  onChangeText={setEmailInput}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />

                <TextInput
                  style={[
                    styles.authInput,
                    {
                      backgroundColor: colors.backgroundElevated,
                      borderColor: colors.border,
                      color: colors.text,
                    },
                  ]}
                  placeholder="Password (min 8 chars)"
                  placeholderTextColor={colors.textMuted}
                  value={passwordInput}
                  onChangeText={setPasswordInput}
                  secureTextEntry
                />

                <MaterialRipple
                  style={styles.authSubmitBtn}
                  onPress={handleAuthSubmit}
                  disabled={isAuthLoading}>
                  <Text style={styles.authSubmitText}>
                    {isAuthLoading
                      ? 'SIGNING IN...'
                      : authMode === 'LOGIN'
                        ? 'SIGN IN TO GAMERBASE'
                        : 'CREATE ACCOUNT'}
                  </Text>
                </MaterialRipple>
              </Card>

              <Text style={styles.hudSectionTitle}>GUEST MODE DISPLAY NAME</Text>
              <Card style={styles.rigCard}>
                <TextInput
                  style={[
                    styles.authInput,
                    {
                      backgroundColor: colors.backgroundElevated,
                      borderColor: colors.border,
                      color: colors.text,
                    },
                  ]}
                  placeholder="Guest Gamertag"
                  placeholderTextColor={colors.textMuted}
                  value={gamertagInput}
                  onChangeText={setGamertagInput}
                />
                <TextInput
                  style={[
                    styles.authInput,
                    {
                      backgroundColor: colors.backgroundElevated,
                      borderColor: colors.border,
                      color: colors.text,
                    },
                  ]}
                  placeholder="Discord Tag (optional)"
                  placeholderTextColor={colors.textMuted}
                  value={discordInput}
                  onChangeText={setDiscordInput}
                />
                <MaterialRipple style={styles.guestSaveBtn} onPress={handleSaveGuestTag}>
                  <Text style={styles.guestSaveText}>Save Guest Nickname</Text>
                </MaterialRipple>
              </Card>
            </>
          ) : null}

          {/* User Portal Sub-Navigation (Rig & Radar / Subscribed / My Content) */}
          <View style={styles.portalSubTabs}>
            <MaterialRipple
              style={[
                styles.portalSubTabBtn,
                { backgroundColor: colors.backgroundCard, borderColor: colors.border },
                profileSubTab === 'RIG' && styles.portalSubTabBtnActive,
              ]}
              onPress={() => setProfileSubTab('RIG')}>
              <Ionicons
                name="hardware-chip-outline"
                size={14}
                color={profileSubTab === 'RIG' ? '#00A76F' : colors.textSecondary}
              />
              <Text
                style={[
                  styles.portalSubTabText,
                  { color: profileSubTab === 'RIG' ? '#00A76F' : colors.textSecondary },
                ]}>
                Rig & Radar
              </Text>
            </MaterialRipple>

            <MaterialRipple
              style={[
                styles.portalSubTabBtn,
                { backgroundColor: colors.backgroundCard, borderColor: colors.border },
                profileSubTab === 'SUBSCRIBED' && styles.portalSubTabBtnActive,
              ]}
              onPress={() => setProfileSubTab('SUBSCRIBED')}>
              <Ionicons
                name="bookmark-outline"
                size={14}
                color={profileSubTab === 'SUBSCRIBED' ? '#00A76F' : colors.textSecondary}
              />
              <Text
                style={[
                  styles.portalSubTabText,
                  { color: profileSubTab === 'SUBSCRIBED' ? '#00A76F' : colors.textSecondary },
                ]}>
                Subscribed ({subscribedThreads.length})
              </Text>
            </MaterialRipple>

            <MaterialRipple
              style={[
                styles.portalSubTabBtn,
                { backgroundColor: colors.backgroundCard, borderColor: colors.border },
                profileSubTab === 'CONTENT' && styles.portalSubTabBtnActive,
              ]}
              onPress={() => setProfileSubTab('CONTENT')}>
              <Ionicons
                name="layers-outline"
                size={14}
                color={profileSubTab === 'CONTENT' ? '#00A76F' : colors.textSecondary}
              />
              <Text
                style={[
                  styles.portalSubTabText,
                  { color: profileSubTab === 'CONTENT' ? '#00A76F' : colors.textSecondary },
                ]}>
                My Content ({myBenchmarks.length + myDiscussions.length})
              </Text>
            </MaterialRipple>
          </View>

          {profileSubTab === 'RIG' && (
            <>
              {/* Compatibility Radar (Web User Portal Parity) */}
              <Text style={styles.hudSectionTitle}>GAME COMPATIBILITY RADAR</Text>
              <Card style={styles.rigCard}>
                <View style={styles.radarGrid}>
                  <View
                    style={[
                      styles.radarBox,
                      { backgroundColor: 'rgba(0, 167, 111, 0.1)', borderColor: 'rgba(0, 167, 111, 0.3)' },
                    ]}>
                    <Text style={[styles.radarCount, { color: '#00A76F' }]}>
                      {(portalOverview?.compatibilityRadar ? portalOverview.compatibilityRadar.filter(r => r.tier === 'OPTIMAL' || r.clearance >= 75).length : 18)}
                    </Text>
                    <Text style={[styles.radarLabel, { color: colors.textSecondary }]}>
                      60+ FPS Ready
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.radarBox,
                      { backgroundColor: 'rgba(255, 171, 0, 0.1)', borderColor: 'rgba(255, 171, 0, 0.3)' },
                    ]}>
                    <Text style={[styles.radarCount, { color: '#FFAB00' }]}>
                      {(portalOverview?.compatibilityRadar ? portalOverview.compatibilityRadar.filter(r => r.tier === 'PLAYABLE' || (r.clearance >= 50 && r.clearance < 75)).length : 4)}
                    </Text>
                    <Text style={[styles.radarLabel, { color: colors.textSecondary }]}>
                      Playable (40-59)
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.radarBox,
                      { backgroundColor: 'rgba(255, 86, 48, 0.1)', borderColor: 'rgba(255, 86, 48, 0.3)' },
                    ]}>
                    <Text style={[styles.radarCount, { color: '#FF5630' }]}>
                      {(portalOverview?.compatibilityRadar ? portalOverview.compatibilityRadar.filter(r => r.tier === 'UPGRADE' || r.clearance < 50).length : 1)}
                    </Text>
                    <Text style={[styles.radarLabel, { color: colors.textSecondary }]}>
                      Upgrade Needed
                    </Text>
                  </View>
                </View>
              </Card>

              {/* System Rig Specifications (Editable + Synced) */}
              <View style={styles.rigHeaderRow}>
                <Text style={[styles.hudSectionTitle, { marginTop: 0, marginBottom: 0 }]}>
                  MY PC HARDWARE SPECS
                </Text>
                <MaterialRipple
                  style={styles.rigEditToggleBtn}
                  onPress={() => setEditingRig(!editingRig)}>
                  <Ionicons
                    name={editingRig ? 'close-outline' : 'create-outline'}
                    size={13}
                    color="#00A76F"
                  />
                  <Text style={styles.rigEditToggleText}>
                    {editingRig ? 'Cancel' : 'Edit Rig'}
                  </Text>
                </MaterialRipple>
              </View>
              <Card style={styles.rigCard}>
                {editingRig ? (
                  <View style={{ gap: 10 }}>
                    <View style={styles.rigEditFieldHeader}>
                      <Text style={[styles.rigLabel, { color: colors.textMuted }]}>
                        GRAPHICS CARD (GPU)
                      </Text>
                      <MaterialRipple onPress={() => setRigSearchType('gpu')}>
                        <Text style={styles.rigSearchHelperText}>Search DB</Text>
                      </MaterialRipple>
                    </View>
                    <TextInput
                      style={[
                        styles.authInput,
                        {
                          backgroundColor: colors.backgroundElevated,
                          borderColor: colors.border,
                          color: colors.text,
                          marginBottom: 0,
                        },
                      ]}
                      placeholder="e.g. NVIDIA RTX 4060 or Intel Arc B580"
                      placeholderTextColor={colors.textMuted}
                      value={rigGpuInput}
                      onChangeText={setRigGpuInput}
                    />

                    <View style={styles.rigEditFieldHeader}>
                      <Text style={[styles.rigLabel, { color: colors.textMuted }]}>
                        PROCESSOR (CPU)
                      </Text>
                      <MaterialRipple onPress={() => setRigSearchType('cpu')}>
                        <Text style={styles.rigSearchHelperText}>Search DB</Text>
                      </MaterialRipple>
                    </View>
                    <TextInput
                      style={[
                        styles.authInput,
                        {
                          backgroundColor: colors.backgroundElevated,
                          borderColor: colors.border,
                          color: colors.text,
                          marginBottom: 0,
                        },
                      ]}
                      placeholder="e.g. Intel Core i5-13400F or Ryzen 5 7500F"
                      placeholderTextColor={colors.textMuted}
                      value={rigCpuInput}
                      onChangeText={setRigCpuInput}
                    />

                    <View style={{ flexDirection: 'row', gap: 8 }}>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.rigLabel, { color: colors.textMuted, marginBottom: 4 }]}>
                          RAM (GB)
                        </Text>
                        <TextInput
                          style={[
                            styles.authInput,
                            {
                              backgroundColor: colors.backgroundElevated,
                              borderColor: colors.border,
                              color: colors.text,
                              marginBottom: 0,
                            },
                          ]}
                          keyboardType="number-pad"
                          placeholder="16"
                          placeholderTextColor={colors.textMuted}
                          value={rigRamInput}
                          onChangeText={setRigRamInput}
                        />
                      </View>
                      <View style={{ flex: 1.4 }}>
                        <Text style={[styles.rigLabel, { color: colors.textMuted, marginBottom: 4 }]}>
                          RESOLUTION
                        </Text>
                        <TextInput
                          style={[
                            styles.authInput,
                            {
                              backgroundColor: colors.backgroundElevated,
                              borderColor: colors.border,
                              color: colors.text,
                              marginBottom: 0,
                            },
                          ]}
                          placeholder="1920x1080"
                          placeholderTextColor={colors.textMuted}
                          value={rigResInput}
                          onChangeText={setRigResInput}
                        />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.rigLabel, { color: colors.textMuted, marginBottom: 4 }]}>
                          HZ
                        </Text>
                        <TextInput
                          style={[
                            styles.authInput,
                            {
                              backgroundColor: colors.backgroundElevated,
                              borderColor: colors.border,
                              color: colors.text,
                              marginBottom: 0,
                            },
                          ]}
                          keyboardType="number-pad"
                          placeholder="144"
                          placeholderTextColor={colors.textMuted}
                          value={rigHzInput}
                          onChangeText={setRigHzInput}
                        />
                      </View>
                    </View>

                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                      <View style={{ flexDirection: 'row', gap: 6 }}>
                        {['1920x1080', '2560x1440', '3840x2160'].map((resPreset) => (
                          <MaterialRipple
                            key={resPreset}
                            style={[
                              styles.resPresetChip,
                              {
                                backgroundColor: colors.backgroundElevated,
                                borderColor: rigResInput === resPreset ? '#00A76F' : colors.border,
                              },
                            ]}
                            onPress={() => setRigResInput(resPreset)}>
                            <Text
                              style={{
                                fontSize: 11,
                                fontWeight: '700',
                                color: rigResInput === resPreset ? '#00A76F' : colors.textSecondary,
                              }}>
                              {resPreset}
                            </Text>
                          </MaterialRipple>
                        ))}
                      </View>
                    </ScrollView>

                    <MaterialRipple
                      style={styles.rigSaveBtn}
                      onPress={async () => {
                        const parsedRam = parseInt(rigRamInput, 10);
                        const parsedHz = parseInt(rigHzInput, 10);
                        await saveRig(
                          {
                            gpu: rigGpuInput.trim() || savedGpu,
                            cpu: rigCpuInput.trim() || savedCpu,
                            ramGb: !isNaN(parsedRam) && parsedRam > 0 ? parsedRam : savedRamGb,
                            displayResolution: rigResInput.trim() || savedResolution,
                            refreshRateHz: !isNaN(parsedHz) && parsedHz > 0 ? parsedHz : savedRefreshHz,
                          },
                          isAuthenticated
                        );
                        setEditingRig(false);
                        Alert.alert('PC Specs Saved', 'Your custom PC hardware profile has been updated.');
                      }}>
                      <Ionicons name="checkmark-circle" size={16} color="#FFFFFF" />
                      <Text style={styles.rigSaveBtnText}>Save My PC Specs</Text>
                    </MaterialRipple>
                  </View>
                ) : (
                  <>
                    <View style={styles.rigRow}>
                      <View style={styles.rigIconCol}>
                        <Ionicons name="hardware-chip" size={18} color="#00A76F" />
                      </View>
                      <View style={styles.rigDetailCol}>
                        <Text style={[styles.rigLabel, { color: colors.textMuted }]}>
                          GRAPHICS CARD (GPU)
                        </Text>
                        <Text style={[styles.rigValue, { color: colors.text }]}>
                          {savedGpu}
                        </Text>
                      </View>
                    </View>

                    <View style={[styles.rigDivider, { backgroundColor: colors.border }]} />

                    <View style={styles.rigRow}>
                      <View style={styles.rigIconCol}>
                        <Ionicons name="speedometer-outline" size={18} color="#5BE49B" />
                      </View>
                      <View style={styles.rigDetailCol}>
                        <Text style={[styles.rigLabel, { color: colors.textMuted }]}>
                          PROCESSOR (CPU)
                        </Text>
                        <Text style={[styles.rigValue, { color: colors.text }]}>
                          {savedCpu}
                        </Text>
                      </View>
                    </View>

                    <View style={[styles.rigDivider, { backgroundColor: colors.border }]} />

                    <View style={styles.rigRow}>
                      <View style={styles.rigIconCol}>
                        <Ionicons name="grid-outline" size={18} color="#00A76F" />
                      </View>
                      <View style={styles.rigDetailCol}>
                        <Text style={[styles.rigLabel, { color: colors.textMuted }]}>
                          MEMORY & DISPLAY
                        </Text>
                        <Text style={[styles.rigValue, { color: colors.text }]}>
                          {savedRamGb}GB RAM • {savedResolution} @ {savedRefreshHz}Hz
                        </Text>
                      </View>
                    </View>
                  </>
                )}
              </Card>

              {/* Preset Gamer Avatars Picker (Web Parity) */}
              {presetAvatars.length > 0 && (
                <>
                  <Text style={styles.hudSectionTitle}>GAMER AVATAR SELECTOR</Text>
                  <Card style={styles.rigCard}>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                      {presetAvatars.map((av) => {
                        const isSelected = user?.avatarUrl === av.url;
                        return (
                          <MaterialRipple
                            key={av.id}
                            style={[
                              styles.avatarPickItem,
                              {
                                backgroundColor: colors.backgroundElevated,
                                borderColor: isSelected ? '#00A76F' : colors.border,
                              },
                            ]}
                            onPress={() => handleSelectAvatar(av.url)}>
                            {av.url ? (
                              <Image
                                source={{ uri: av.url }}
                                style={[
                                  styles.avatarPickImg,
                                  { backgroundColor: colors.backgroundCard },
                                ]}
                              />
                            ) : (
                              <View
                                style={[
                                  styles.avatarPickImg,
                                  {
                                    backgroundColor: colors.backgroundCard,
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                  },
                                ]}>
                                <Ionicons name="person-circle-outline" size={26} color="#00A76F" />
                              </View>
                            )}
                            <Text
                              style={[
                                styles.avatarPickLabel,
                                { color: isSelected ? '#00A76F' : colors.textSecondary },
                              ]}
                              numberOfLines={1}>
                              {av.label}
                            </Text>
                          </MaterialRipple>
                        );
                      })}
                    </ScrollView>
                  </Card>
                </>
              )}
            </>
          )}

          {profileSubTab === 'SUBSCRIBED' && (
            <Card style={styles.rigCard}>
              <Text style={[styles.hudSectionTitle, { marginTop: 0 }]}>
                SUBSCRIBED THREADS ({subscribedThreads.length})
              </Text>
              {isLoadingProfileData ? (
                <ActivityIndicator size="small" color="#00A76F" style={{ marginVertical: 16 }} />
              ) : subscribedThreads.length === 0 ? (
                <Text style={{ color: colors.textMuted, fontSize: 12.5, paddingVertical: 12 }}>
                  You haven&apos;t followed any threads yet. Open any discussion and tap &quot;Follow&quot; to get instant alerts!
                </Text>
              ) : (
                subscribedThreads.map((t) => (
                  <MaterialRipple
                    key={t.id}
                    style={[styles.miniPostItem, { borderBottomColor: colors.border }]}
                    onPress={() => handleOpenThread(t)}>
                    <Text style={[styles.miniPostTitle, { color: colors.text }]} numberOfLines={1}>
                      {t.title}
                    </Text>
                    <Text style={{ color: colors.textMuted, fontSize: 11 }}>
                      {t.boardName} • ðŸ”¥ {t.votesCount} • ðŸ’¬ {t.commentsCount}
                    </Text>
                  </MaterialRipple>
                ))
              )}
            </Card>
          )}

          {profileSubTab === 'CONTENT' && (
            <Card style={styles.rigCard}>
              <Text style={[styles.hudSectionTitle, { marginTop: 0 }]}>
                MY DISCUSSIONS ({myDiscussions.length}) & BENCHMARKS ({myBenchmarks.length})
              </Text>
              {myDiscussions.length === 0 && myBenchmarks.length === 0 ? (
                <Text style={{ color: colors.textMuted, fontSize: 12.5, paddingVertical: 12 }}>
                  No submitted discussions or benchmarks yet. Tap the center &quot;Post&quot; button to share!
                </Text>
              ) : (
                <>
                  {myDiscussions.map((d) => (
                    <MaterialRipple
                      key={`disc-${d.id}`}
                      style={[styles.miniPostItem, { borderBottomColor: colors.border }]}
                      onPress={() => handleOpenThread(d)}>
                      <Text style={[styles.miniPostTitle, { color: colors.text }]} numberOfLines={1}>
                        ðŸ“ {d.title}
                      </Text>
                      <Text style={{ color: colors.textMuted, fontSize: 11 }}>
                        {d.createdAt} • ðŸ”¥ {d.votesCount} • ðŸ’¬ {d.commentsCount}
                      </Text>
                    </MaterialRipple>
                  ))}
                  {myBenchmarks.map((b) => (
                    <View
                      key={`bench-${b.id}`}
                      style={[styles.miniPostItem, { borderBottomColor: colors.border }]}>
                      <Text style={[styles.miniPostTitle, { color: colors.text }]} numberOfLines={1}>
                        âš¡ {b.gameTitle} â€” {b.avgFps} AVG FPS
                      </Text>
                      <Text style={{ color: colors.textMuted, fontSize: 11 }}>
                        {b.gpuName} • {b.cpuName} • {b.resolution} ({b.preset})
                      </Text>
                    </View>
                  ))}
                </>
              )}
            </Card>
          )}
        </ScrollView>
      )}

      {/* POST THREAD DETAIL & COMMENTS MODAL (Web Fire/Ice Parity + Overflow-Safe + Safe-Area Input) */}
      <Modal
        visible={!!activePostDetail}
        animationType="slide"
        transparent
        onRequestClose={() => { setReplyingToComment(null); closePostDetail(); }}>
        <KeyboardAvoidingView
          style={styles.threadModalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View
            style={[
              styles.threadModalSheet,
              {
                backgroundColor: colors.background,
                borderColor: 'rgba(0, 167, 111, 0.35)',
              },
            ]}>
            {activePostDetail && (
              <>
                {/* Thread Header */}
                <View
                  style={[
                    styles.threadHeaderBar,
                    { backgroundColor: colors.backgroundCard, borderBottomColor: colors.border },
                  ]}>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={styles.threadBoardLabel} numberOfLines={1}>
                      {activePostDetail.post.boardName.toUpperCase()}
                    </Text>
                    <Text
                      style={[styles.threadHeaderTitle, { color: colors.text }]}
                      numberOfLines={1}>
                      {activePostDetail.post.title}
                    </Text>
                  </View>

                  <MaterialRipple
                    style={[
                      styles.subscribePill,
                      isSubscribedThread && styles.subscribePillActive,
                    ]}
                    onPress={handleToggleSubscribe}>
                    <Ionicons
                      name={isSubscribedThread ? 'notifications' : 'notifications-outline'}
                      size={14}
                      color={isSubscribedThread ? '#FFFFFF' : '#00A76F'}
                    />
                    <Text
                      style={[
                        styles.subscribePillText,
                        isSubscribedThread && { color: '#FFFFFF' },
                      ]}>
                      {isSubscribedThread ? 'Following' : 'Follow'}
                    </Text>
                  </MaterialRipple>

                  <MaterialRipple
                    borderless
                    onPress={() => { setReplyingToComment(null); closePostDetail(); }} style={{ padding: 6, marginLeft: 4 }}>
                    <Ionicons name="close" size={22} color={colors.textSecondary} />
                  </MaterialRipple>
                </View>

                <ScrollView
                  style={{ flex: 1 }}
                  contentContainerStyle={{ padding: 16, paddingBottom: 28 }}
                  keyboardShouldPersistTaps="handled">
                  {/* Full Post Body Card */}
                  <Card style={{ marginBottom: 14 }}>
                    <View style={styles.postHeader}>
                      <View
                        style={[
                          styles.authorAvatar,
                          { backgroundColor: colors.backgroundElevated },
                        ]}>
                        <Text style={styles.authorAvatarText}>
                          {activePostDetail.post.author.username.slice(0, 2).toUpperCase()}
                        </Text>
                      </View>
                      <View style={{ flex: 1, minWidth: 0 }}>
                        <Text
                          style={[styles.authorName, { color: colors.text }]}
                          numberOfLines={1}>
                          {activePostDetail.post.author.username}
                        </Text>
                        <Text
                          style={[styles.postDate, { color: colors.textMuted }]}
                          numberOfLines={1}>
                          {activePostDetail.post.createdAt} • {activePostDetail.post.author.karma}{' '}
                          Karma
                        </Text>
                      </View>
                    </View>

                    <Text style={[styles.threadFullTitle, { color: colors.text }]}>
                      {activePostDetail.post.title}
                    </Text>
                    <Text style={[styles.threadFullBody, { color: colors.textSecondary }]}>
                      {activePostDetail.post.body}
                    </Text>

                    {/* Modal Fire & Ice Voting Bar */}
                    <View
                      style={[
                        styles.actionBar,
                        { borderTopColor: colors.border, marginTop: 14 },
                      ]}>
                      <View style={styles.actionLeft}>
                              <View
                          style={[
                            styles.fireIceCluster,
                            { backgroundColor: colors.backgroundElevated, borderColor: colors.border },
                            activePostDetail.post.userVote === 1 && styles.fireClusterBorder,
                            activePostDetail.post.userVote === -1 && styles.iceClusterBorder,
                          ]}>
                          <MaterialRipple
                            style={[
                              styles.fireIceBtn,
                              activePostDetail.post.userVote === 1 && styles.fireBtnActive,
                            ]}
                            rippleColor="rgba(255, 87, 34, 0.35)"
                            onPress={() => handleVote(activePostDetail.post.id, 1)}>
                            <Ionicons
                              name={activePostDetail.post.userVote === 1 ? 'flame' : 'flame-outline'}
                              size={18}
                              color={activePostDetail.post.userVote === 1 ? '#FF5722' : colors.textSecondary}
                            />
                          </MaterialRipple>

                          <View style={styles.heatScoreBox}>
                            <Text
                              style={[
                                styles.heatScoreText,
                                {
                                  color:
                                    activePostDetail.post.userVote === 1
                                      ? '#FF5722'
                                      : activePostDetail.post.userVote === -1
                                        ? '#00B8D9'
                                        : colors.text,
                                },
                              ]}>
                              {activePostDetail.post.votesCount > 0
                                ? `+${activePostDetail.post.votesCount}`
                                : activePostDetail.post.votesCount}
                            </Text>
                          </View>

                          <MaterialRipple
                            style={[
                              styles.fireIceBtn,
                              activePostDetail.post.userVote === -1 && styles.iceBtnActive,
                            ]}
                            rippleColor="rgba(0, 240, 255, 0.35)"
                            onPress={() => handleVote(activePostDetail.post.id, -1)}>
                            <Ionicons
                              name={activePostDetail.post.userVote === -1 ? 'snow' : 'snow-outline'}
                              size={17}
                              color={activePostDetail.post.userVote === -1 ? '#00B8D9' : colors.textSecondary}
                            />
                          </MaterialRipple>
                        </View>

                        <MaterialRipple
                          style={[
                            styles.votePill,
                            { backgroundColor: colors.backgroundElevated, borderColor: colors.border },
                            activePostDetail.post.isHelpfulMarked && styles.votePillActive,
                          ]}
                          onPress={() => handleHelpful(activePostDetail.post.id)}>
                          <Ionicons
                            name={activePostDetail.post.isHelpfulMarked ? 'bulb' : 'bulb-outline'}
                            size={14}
                            color={
                              activePostDetail.post.isHelpfulMarked
                                ? '#00A76F'
                                : colors.textSecondary
                            }
                          />
                          <Text
                            style={[
                              styles.actionBtnText,
                              {
                                color: activePostDetail.post.isHelpfulMarked
                                  ? '#00A76F'
                                  : colors.textSecondary,
                              },
                            ]}>
                            Useful
                          </Text>
                        </MaterialRipple>
                      </View>
                    </View>
                  </Card>

                  {/* Comments Section Header */}
                  <View style={styles.commentsHeaderRow}>
                    <Text style={styles.commentsHeaderTitle}>
                      REPLIES & DISCUSSION ({activePostDetail.comments.length})
                    </Text>
                    {isLoadingPostDetail && (
                      <ActivityIndicator size="small" color="#00A76F" />
                    )}
                  </View>

                  {activePostDetail.comments.length === 0 && !isLoadingPostDetail ? (
                    <View style={styles.noCommentsBox}>
                      <Ionicons name="chatbubbles-outline" size={36} color={colors.textMuted} />
                      <Text style={{ color: colors.textMuted, fontSize: 13, marginTop: 8 }}>
                        No replies yet. Be the first to start the discussion below!
                      </Text>
                    </View>
                  ) : (() => {
                    const commentsMap = new Map<number, typeof activePostDetail.comments[0]>();
                    activePostDetail.comments.forEach((c) => commentsMap.set(c.id, c));
                    const sortedComments = [...activePostDetail.comments].sort((a, b) => {
                      if (a.path && b.path) {
                        return a.path.localeCompare(b.path);
                      }
                      return a.id - b.id;
                    });

                    return sortedComments.map((c) => {
                      const cFire = c.userVote === 1;
                      const cIce = c.userVote === -1;
                      const depth = Math.min(c.depth || 0, 3);
                      const isChild = depth > 0;
                      const parentComment = c.parentId ? commentsMap.get(c.parentId) : undefined;
                      const replyingToUser = parentComment?.author?.username;

                      return (
                        <View
                          key={c.id}
                          style={[
                            styles.commentCard,
                            {
                              backgroundColor: colors.backgroundCard,
                              borderColor: isChild ? 'rgba(0, 167, 111, 0.35)' : colors.border,
                              marginLeft: isChild ? depth * 14 : 0,
                              borderLeftWidth: isChild ? 3 : 1,
                              borderLeftColor: isChild ? '#00A76F' : colors.border,
                            },
                          ]}>
                          <View style={styles.commentTopRow}>
                            <View style={styles.commentAuthorGroup}>
                              <View style={[styles.commentAvatarCircle, { backgroundColor: colors.backgroundElevated }]}>
                                <Text style={styles.commentAvatarInitial}>
                                  {c.author.username.slice(0, 1).toUpperCase()}
                                </Text>
                              </View>
                              <View style={{ flex: 1 }}>
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                                  <Text
                                    style={[styles.commentAuthor, { color: '#00A76F' }]}
                                    numberOfLines={1}>
                                    {c.author.username}
                                  </Text>
                                  {c.author.karma !== undefined && (
                                    <Text style={{ fontSize: 10, color: colors.textMuted }}>
                                      • {c.author.karma}k
                                    </Text>
                                  )}
                                </View>
                                {replyingToUser && (
                                  <View style={styles.replyContextRow}>
                                    <Ionicons name="return-down-forward" size={11} color="#00A76F" />
                                    <Text style={[styles.replyContextText, { color: colors.textSecondary }]}>
                                      replying to <Text style={{ color: '#00A76F', fontWeight: '700' }}>@{replyingToUser}</Text>
                                    </Text>
                                  </View>
                                )}
                              </View>
                            </View>
                            <Text style={[styles.commentDate, { color: colors.textMuted }]}>
                              {c.createdAt}
                            </Text>
                          </View>

                          <Text style={[styles.commentBody, { color: colors.text }]}>
                            {c.body}
                          </Text>

                          {/* Comment Voting & Reply Action Bar */}
                          <View style={styles.commentActionsRow}>
                            <View
                              style={[
                                styles.commentVoteCluster,
                                { backgroundColor: colors.backgroundElevated, borderColor: colors.border },
                              ]}>
                              <MaterialRipple
                                style={[styles.commentMiniVoteBtn, cFire && styles.fireBtnActive]}
                                rippleColor="rgba(255, 87, 34, 0.35)"
                                onPress={() => handleCommentVote(c.id, 1)}>
                                <Ionicons
                                  name={cFire ? 'flame' : 'flame-outline'}
                                  size={13}
                                  color={cFire ? '#FF5722' : colors.textSecondary}
                                />
                              </MaterialRipple>

                              <View style={styles.commentScoreBox}>
                                <Text
                                  style={[
                                    styles.commentScoreText,
                                    {
                                      color: cFire
                                        ? '#FF5722'
                                        : cIce
                                          ? '#00B8D9'
                                          : colors.textSecondary,
                                    },
                                  ]}>
                                  {c.score > 0 ? `+${c.score}` : c.score}
                                </Text>
                              </View>

                              <MaterialRipple
                                style={[styles.commentMiniVoteBtn, cIce && styles.iceBtnActive]}
                                rippleColor="rgba(0, 240, 255, 0.35)"
                                onPress={() => handleCommentVote(c.id, -1)}>
                                <Ionicons
                                  name={cIce ? 'snow' : 'snow-outline'}
                                  size={12}
                                  color={cIce ? '#00B8D9' : colors.textSecondary}
                                />
                              </MaterialRipple>
                            </View>

                            {/* Reply Button */}
                            <MaterialRipple
                              style={[
                                styles.commentReplyBtn,
                                { backgroundColor: colors.backgroundElevated, borderColor: colors.border },
                              ]}
                              onPress={() => setReplyingToComment({ id: c.id, username: c.author.username })}>
                              <Ionicons name="arrow-undo-outline" size={12} color={colors.textSecondary} />
                              <Text style={[styles.commentReplyBtnText, { color: colors.textSecondary }]}>Reply</Text>
                            </MaterialRipple>
                          </View>
                        </View>
                      );
                    });
                  })()}
                </ScrollView>

                {/* Active Reply-To Banner */}
                {replyingToComment && (
                  <View
                    style={[
                      styles.replyBanner,
                      { backgroundColor: colors.backgroundElevated, borderColor: colors.border },
                    ]}>
                    <View style={styles.replyBannerLeft}>
                      <Ionicons name="return-down-forward" size={13} color="#00A76F" />
                      <Text style={[styles.replyBannerText, { color: colors.textSecondary }]}>
                        Replying to <Text style={{ color: '#00A76F', fontWeight: '800' }}>@{replyingToComment.username}</Text>
                      </Text>
                    </View>
                    <MaterialRipple
                      borderless
                      style={styles.replyBannerCloseBtn}
                      onPress={() => setReplyingToComment(null)}>
                      <Ionicons name="close" size={16} color={colors.textMuted} />
                    </MaterialRipple>
                  </View>
                )}

                {/* Safe-Area Protected Reply Input Bar */}
                <View
                  style={[
                    styles.commentInputBar,
                    {
                      backgroundColor: colors.backgroundCard,
                      borderTopColor: colors.border,
                      paddingBottom: Math.max(insets.bottom + 8, 14),
                    },
                  ]}>
                  <TextInput
                    style={[
                      styles.commentInputField,
                      {
                        backgroundColor: colors.backgroundElevated,
                        borderColor: colors.border,
                        color: colors.text,
                      },
                    ]}
                    placeholder={
                      isAuthenticated
                        ? `Reply as ${user?.username}...`
                        : 'Write a reply (signs in to post)...'
                    }
                    placeholderTextColor={colors.textMuted}
                    value={commentInput}
                    onChangeText={setCommentInput}
                    onSubmitEditing={handleSendComment}
                    returnKeyType="send"
                  />
                  <MaterialRipple
                    style={[
                      styles.commentSendBtn,
                      (!commentInput.trim() || isSendingComment) && { opacity: 0.45 },
                    ]}
                    onPress={handleSendComment}
                    disabled={!commentInput.trim() || isSendingComment}>
                    {isSendingComment ? (
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : (
                      <Ionicons name="send" size={16} color="#FFFFFF" />
                    )}
                  </MaterialRipple>
                </View>
              </>
            )}
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <SearchSelectModal
        visible={rigSearchType !== null}
        title={rigSearchType === 'cpu' ? 'Search or Enter CPU' : 'Search or Enter GPU'}
        searchPlaceholder={
          rigSearchType === 'cpu'
            ? 'Search CPU or type custom model...'
            : 'Search GPU or type custom model...'
        }
        allowCustomInput
        customInputLabel={rigSearchType === 'cpu' ? 'Use Custom CPU' : 'Use Custom GPU'}
        selectedId={rigSearchType === 'cpu' ? rigCpuInput : rigGpuInput}
        options={[]}
        onSearchAsync={async (q) => {
          if (!rigSearchType) return [];
          const res = await calculatorsApi.searchHardware(q, rigSearchType);
          if (rigSearchType === 'cpu') {
            return (res.cpus || []).map((c): SearchOption => {
              const name = `${c.brand ? c.brand + ' ' : ''}${c.model}`.trim();
              return {
                id: name,
                label: name,
                sublabel: `Tier Score ${c.syntheticTier || 75}`,
                icon: 'hardware-chip-outline',
              };
            });
          }
          return (res.gpus || []).map((g): SearchOption => {
            const name = `${g.brand ? g.brand + ' ' : ''}${g.model}`.trim();
            return {
              id: name,
              label: name,
              sublabel: `${g.vramMb ? Math.round(g.vramMb / 1024) : 8}GB VRAM • Tier ${g.syntheticTier || 75}`,
              icon: 'tv-outline',
            };
          });
        }}
        onSelect={(opt) => {
          if (rigSearchType === 'cpu') setRigCpuInput(opt.label);
          else if (rigSearchType === 'gpu') setRigGpuInput(opt.label);
        }}
        onClose={() => setRigSearchType(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  segmentBar: {
    flexDirection: 'row',
    marginHorizontal: THEME.spacing.lg,
    marginTop: THEME.spacing.md,
    marginBottom: THEME.spacing.xs,
    borderRadius: THEME.borderRadius.md,
    borderWidth: 1,
    padding: 4,
    ...THEME.shadows.card,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    paddingHorizontal: 4,
    borderRadius: THEME.borderRadius.sm,
    overflow: 'hidden',
    gap: 5,
  },
  segmentBtnActive: {
    ...THEME.shadows.greenGlow,
  },
  segmentCommsIconWrap: {
    position: 'relative',
  },
  commsGreenDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: THEME.colors.emerald,
    position: 'absolute',
    top: -2,
    right: -3,
  },
  segmentText: {
    fontSize: 11,
    fontWeight: '700',
    flexShrink: 1,
  },
  segmentTextActive: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  feedContainer: {
    flex: 1,
  },
  storiesSection: {
    paddingVertical: 10,
  },
  storiesList: {
    paddingHorizontal: 4,
    gap: 14,
  },
  addStoryItem: {
    alignItems: 'center',
    width: 62,
  },
  addStoryCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#00A76F',
    backgroundColor: 'rgba(0, 167, 111, 0.12)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  addStoryText: {
    fontSize: 10,
    fontWeight: '600',
  },
  storyItem: {
    alignItems: 'center',
    width: 64,
    position: 'relative',
  },
  storyGradientRing: {
    width: 56,
    height: 56,
    borderRadius: 28,
    padding: 2.5,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  storyAvatarInside: {
    width: '100%',
    height: '100%',
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
  },
  storyAvatarText: {
    fontSize: 13,
    fontWeight: '800',
  },
  liveIndicator: {
    position: 'absolute',
    bottom: 14,
    backgroundColor: '#FF5630',
    paddingHorizontal: 5,
    paddingVertical: 1.5,
    borderRadius: 4,
  },
  liveText: {
    color: '#FFFFFF',
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  storyUsername: {
    fontSize: 10,
    fontWeight: '600',
  },
  quickComposerWrapper: {
    marginBottom: 10,
  },
  quickComposerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: THEME.borderRadius.lg,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
  },
  composerAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0, 167, 111, 0.16)',
    borderWidth: 1,
    borderColor: '#00A76F',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  composerAvatarText: {
    color: '#00A76F',
    fontSize: 11,
    fontWeight: '800',
  },
  composerText: {
    flex: 1,
    fontSize: 12,
  },
  composerIconBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  searchSortWrapper: {
    marginBottom: 10,
    gap: 8,
  },
  feedSearchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 7,
    gap: 8,
  },
  feedSearchInput: {
    flex: 1,
    fontSize: 12.5,
    paddingVertical: 2,
  },
  sortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  sortTabsGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  sortPill: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  sortPillActive: {
    backgroundColor: 'rgba(0, 167, 111, 0.16)',
    borderColor: '#00A76F',
  },
  sortPillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  sortPillTextActive: {
    color: '#00A76F',
    fontWeight: '800',
  },
  soundQuickPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  categoriesScroll: {
    flexGrow: 0,
    marginBottom: 10,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    marginRight: 6,
  },
  categoryChipActive: {
    backgroundColor: 'rgba(0, 167, 111, 0.14)',
    borderColor: '#00A76F',
  },
  categoryChipText: {
    fontSize: 11,
    fontWeight: '700',
  },
  categoryChipTextActive: {
    color: '#00A76F',
    fontWeight: '800',
  },
  leaderboardBar: {
    borderRadius: 14,
    padding: 10,
    borderWidth: 1,
    marginBottom: 10,
  },
  leaderboardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 6,
  },
  leaderboardTitle: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.7,
  },
  leaderPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    marginRight: 6,
  },
  leaderRank: {
    fontSize: 10,
    fontWeight: '900',
    color: '#FFAB00',
  },
  leaderName: {
    fontSize: 11,
    fontWeight: '700',
  },
  leaderKarma: {
    fontSize: 10,
    fontWeight: '800',
    color: '#00A76F',
  },
  boardsScroll: {
    paddingVertical: 4,
    flexGrow: 0,
    marginBottom: 10,
  },
  boardPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: THEME.borderRadius.full,
    borderWidth: 1,
    marginRight: 6,
  },
  boardPillActive: {
    backgroundColor: 'rgba(0, 167, 111, 0.16)',
    borderColor: '#00A76F',
  },
  boardPillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  boardPillTextActive: {
    color: '#00A76F',
    fontWeight: '800',
  },
  postsList: {
    padding: THEME.spacing.lg,
    paddingTop: 4,
    paddingBottom: 110,
    gap: THEME.spacing.md,
  },
  emptyFeedBox: {
    alignItems: 'center',
    paddingVertical: 42,
    gap: 8,
  },
  emptyFeedTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  emptyFeedSub: {
    fontSize: 12.5,
    textAlign: 'center',
    paddingHorizontal: 24,
  },
  emptyCreateBtn: {
    marginTop: 8,
    backgroundColor: '#00A76F',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
  },
  emptyCreateBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
  },
  postCard: {
    marginBottom: THEME.spacing.xs,
    overflow: 'hidden',
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  authorAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    marginRight: 10,
    borderWidth: 1.5,
    borderColor: '#00A76F',
  },
  authorAvatarText: {
    color: '#00A76F',
    fontSize: 12,
    fontWeight: '800',
  },
  onlineDot: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
    backgroundColor: '#00A76F',
    position: 'absolute',
    bottom: -1,
    right: -1,
    borderWidth: 1.5,
    borderColor: '#141A21',
  },
  authorMeta: {
    flex: 1,
    minWidth: 0,
  },
  authorNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 4,
  },
  authorName: {
    fontSize: 13,
    fontWeight: '800',
    flexShrink: 1,
  },
  authorKarma: {
    fontSize: 11,
  },
  postDate: {
    fontSize: 11,
    marginTop: 1,
  },
  tagsWrapRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 8,
  },
  tagChipEmerald: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: 'rgba(0, 167, 111, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(0, 167, 111, 0.3)',
    maxWidth: '100%',
  },
  tagChipEmeraldText: {
    color: '#00A76F',
    fontSize: 10.5,
    fontWeight: '800',
    flexShrink: 1,
  },
  tagChipMuted: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  tagChipMutedText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  postTitle: {
    fontSize: 15,
    fontWeight: '800',
    lineHeight: 21,
    marginBottom: 6,
  },
  postSnippet: {
    fontSize: 12.5,
    lineHeight: 18,
    marginBottom: 12,
  },
  actionBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    borderTopWidth: 1,
    paddingTop: 10,
    gap: 6,
  },
  actionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    flex: 1,
    gap: 6,
  },
  fireIceCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 999,
    borderWidth: 1,
    padding: 2,
  },
  fireClusterBorder: {
    borderColor: 'rgba(255, 87, 34, 0.5)',
    backgroundColor: 'rgba(255, 87, 34, 0.08)',
  },
  iceClusterBorder: {
    borderColor: 'rgba(0, 240, 255, 0.5)',
    backgroundColor: 'rgba(0, 240, 255, 0.08)',
  },
  fireIceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  fireBtnActive: {
    backgroundColor: 'rgba(255, 87, 34, 0.18)',
  },
  iceBtnActive: {
    backgroundColor: 'rgba(0, 240, 255, 0.18)',
  },
  fireIceEmoji: {
    fontSize: 12,
  },
  fireIceLabel: {
    fontSize: 10.5,
    fontWeight: '800',
  },
  heatScoreBox: {
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heatScoreText: {
    fontSize: 11.5,
    fontWeight: '900',
  },
  votePill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: THEME.borderRadius.full,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderWidth: 1,
    gap: 4,
  },
  votePillActive: {
    backgroundColor: 'rgba(0, 167, 111, 0.16)',
    borderColor: '#00A76F',
  },
  actionBtnText: {
    fontSize: 11,
    fontWeight: '700',
  },
  bookmarkBtn: {
    padding: 6,
    borderRadius: THEME.borderRadius.full,
  },
  commsContainer: {
    flex: 1,
  },
  commsContent: {
    padding: THEME.spacing.lg,
    paddingBottom: 110,
  },
  commsSearchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: THEME.borderRadius.full,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    marginBottom: 14,
  },
  commsSearchInput: {
    flex: 1,
    fontSize: 12,
    marginLeft: 8,
  },
  commsSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  commsSectionTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#00A76F',
    letterSpacing: 0.8,
  },
  chatThreadCard: {
    marginBottom: 8,
    padding: 12,
  },
  chatThreadContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  chatAvatarWrapper: {
    marginRight: 12,
  },
  chatCallRing: {
    width: 46,
    height: 46,
    borderRadius: 23,
    padding: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chatAvatarInner: {
    width: '100%',
    height: '100%',
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chatAvatarText: {
    color: '#00A76F',
    fontSize: 14,
    fontWeight: '800',
  },
  chatTextInfo: {
    flex: 1,
    minWidth: 0,
    marginRight: 8,
  },
  chatNameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  chatName: {
    fontSize: 13.5,
    fontWeight: '800',
    flex: 1,
    marginRight: 6,
  },
  chatTime: {
    fontSize: 10,
    fontWeight: '700',
  },
  chatGameStatus: {
    fontSize: 10.5,
    color: '#00A76F',
    fontWeight: '700',
    marginTop: 2,
  },
  chatLastMsg: {
    fontSize: 11.5,
    marginTop: 2,
  },
  chatActionsCol: {
    alignItems: 'flex-end',
  },
  joinChatPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#00A76F',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  joinChatPillText: {
    color: '#04180F',
    fontSize: 11,
    fontWeight: '900',
  },
  profileContainer: {
    flex: 1,
  },
  profileContent: {
    padding: THEME.spacing.lg,
    paddingBottom: 110,
  },
  gamerCard: {
    marginBottom: THEME.spacing.md,
  },
  gamerCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: THEME.spacing.md,
    marginBottom: THEME.spacing.md,
  },
  avatarGradientRing: {
    width: 60,
    height: 60,
    borderRadius: 30,
    padding: 3,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarCircleInside: {
    width: '100%',
    height: '100%',
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  gamerMeta: {
    flex: 1,
    minWidth: 0,
  },
  gamerUsername: {
    fontSize: 18,
    fontWeight: '900',
    marginBottom: 4,
  },
  gamerBadgeRow: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
  },
  deleteAccountPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255, 86, 48, 0.35)',
    backgroundColor: 'rgba(255, 86, 48, 0.08)',
  },
  deleteAccountText: {
    color: '#FF5630',
    fontSize: 10.5,
    fontWeight: '800',
  },
  logoutPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 86, 48, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255, 86, 48, 0.35)',
  },
  logoutText: {
    color: '#FF5630',
    fontSize: 11,
    fontWeight: '800',
  },
  themeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
  },
  themeToggleBtn: {
    backgroundColor: '#00A76F',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  themeToggleBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '900',
  },
  soundTestBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  inboxShortcutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 8,
  },
  portalSubTabs: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 10,
    marginBottom: 4,
  },
  portalSubTabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 9,
    paddingHorizontal: 6,
    borderRadius: 10,
    borderWidth: 1,
  },
  portalSubTabBtnActive: {
    backgroundColor: 'rgba(0, 167, 111, 0.14)',
    borderColor: '#00A76F',
  },
  portalSubTabText: {
    fontSize: 11,
    fontWeight: '800',
  },
  radarGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  radarBox: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  radarCount: {
    fontSize: 20,
    fontWeight: '900',
  },
  radarLabel: {
    fontSize: 10,
    fontWeight: '700',
    marginTop: 3,
    textAlign: 'center',
  },
  avatarPickItem: {
    alignItems: 'center',
    padding: 8,
    borderRadius: 12,
    borderWidth: 1.5,
    marginRight: 10,
    width: 78,
  },
  avatarPickImg: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginBottom: 5,
  },
  avatarPickLabel: {
    fontSize: 10,
    fontWeight: '700',
  },
  miniPostItem: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 3,
  },
  miniPostTitle: {
    fontSize: 13,
    fontWeight: '800',
  },
  hudSectionTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#00A76F',
    letterSpacing: 0.6,
    marginTop: THEME.spacing.md,
    marginBottom: THEME.spacing.sm,
  },
  authTabsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  authTabBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(145, 158, 171, 0.2)',
  },
  authTabBtnActive: {
    backgroundColor: 'rgba(0, 167, 111, 0.16)',
    borderColor: '#00A76F',
  },
  authTabText: {
    fontSize: 12,
    fontWeight: '700',
  },
  authTabTextActive: {
    color: '#00A76F',
    fontWeight: '800',
  },
  authInput: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    marginBottom: 10,
  },
  authSubmitBtn: {
    backgroundColor: '#00A76F',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  authSubmitText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  guestSaveBtn: {
    backgroundColor: 'rgba(0, 167, 111, 0.16)',
    borderWidth: 1,
    borderColor: '#00A76F',
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  guestSaveText: {
    color: '#00A76F',
    fontSize: 12,
    fontWeight: '800',
  },
  rigHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    marginBottom: 8,
  },
  rigEditToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(0, 167, 111, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(0, 167, 111, 0.35)',
  },
  rigEditToggleText: {
    color: '#00A76F',
    fontSize: 11,
    fontWeight: '800',
  },
  rigEditFieldHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rigSearchHelperText: {
    color: '#00A76F',
    fontSize: 11,
    fontWeight: '800',
  },
  resPresetChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  rigSaveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#00A76F',
    paddingVertical: 11,
    borderRadius: 10,
    marginTop: 2,
  },
  rigSaveBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '900',
  },
  rigCard: {
    padding: THEME.spacing.md,
  },
  rigRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rigIconCol: {
    width: 38,
    height: 38,
    borderRadius: THEME.borderRadius.sm,
    backgroundColor: 'rgba(0, 167, 111, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(0, 167, 111, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  rigDetailCol: {
    flex: 1,
    minWidth: 0,
  },
  rigLabel: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  rigValue: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: 2,
  },
  rigDivider: {
    height: 1,
    marginVertical: 10,
  },
  threadModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(5, 8, 12, 0.82)',
    justifyContent: 'flex-end',
  },
  threadModalSheet: {
    height: '90%',
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    borderTopWidth: 1.5,
    overflow: 'hidden',
  },
  threadHeaderBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    gap: 8,
  },
  threadBoardLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: '#00A76F',
    letterSpacing: 0.8,
  },
  threadHeaderTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  subscribePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#00A76F',
    backgroundColor: 'rgba(0, 167, 111, 0.12)',
  },
  subscribePillActive: {
    backgroundColor: '#00A76F',
  },
  subscribePillText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#00A76F',
  },
  threadFullTitle: {
    fontSize: 17,
    fontWeight: '900',
    lineHeight: 23,
    marginBottom: 8,
  },
  threadFullBody: {
    fontSize: 13.5,
    lineHeight: 20,
  },
  commentsHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  commentsHeaderTitle: {
    fontSize: 11,
    fontWeight: '900',
    color: '#00A76F',
    letterSpacing: 0.8,
  },
  noCommentsBox: {
    paddingVertical: 24,
    alignItems: 'center',
  },
  commentCard: {
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  commentTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
    gap: 8,
  },
  commentAuthor: {
    fontSize: 12,
    fontWeight: '800',
    flex: 1,
  },
  commentDate: {
    fontSize: 10.5,
  },
  commentBody: {
    fontSize: 13,
    lineHeight: 18,
  },
  commentVoteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
  },
  commentVoteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
  },
  commentInputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingTop: 10,
    borderTopWidth: 1,
    gap: 8,
  },
  commentInputField: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 9,
    fontSize: 13,
  },
  commentAuthorGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  commentAvatarCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  commentAvatarInitial: {
    fontSize: 11,
    fontWeight: '800',
    color: '#00A76F',
  },
  replyContextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginTop: 2,
  },
  replyContextText: {
    fontSize: 10.5,
  },
  commentActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  commentVoteCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 999,
    borderWidth: 1,
    padding: 2,
  },
  commentMiniVoteBtn: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  commentScoreBox: {
    paddingHorizontal: 5,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 22,
  },
  commentScoreText: {
    fontSize: 11,
    fontWeight: '800',
  },
  commentReplyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  commentReplyBtnText: {
    fontSize: 11,
    fontWeight: '700',
  },
  replyBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderTopWidth: 1,
  },
  replyBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  replyBannerText: {
    fontSize: 12,
  },
  replyBannerCloseBtn: {
    padding: 4,
  },
  commentSendBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#00A76F',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
