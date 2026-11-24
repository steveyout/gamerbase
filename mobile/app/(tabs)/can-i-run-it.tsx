import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Linking,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Clipboard from 'expo-clipboard';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Chip as PaperChip, Searchbar } from 'react-native-paper';
import { THEME } from '../../src/constants/theme';
import { Badge } from '../../src/components/Badge';
import { MaterialRipple } from '../../src/components/MaterialRipple';
import { GameCard } from '../../src/components/GameCard';
import { SearchOption, SearchSelectModal } from '../../src/components/SearchSelectModal';
import { GameCardSkeleton } from '../../src/components/Skeleton';
import { calculatorsApi, gamesApi } from '../../src/services/apiServices';
import { useAuthStore } from '../../src/store/useAuthStore';
import { useGameCatalogStore } from '../../src/store/useGameCatalogStore';
import { useModerationStore } from '../../src/store/useModerationStore';
import { estimateHardwareTier, useRigStore } from '../../src/store/useRigStore';
import { useSquadStore } from '../../src/store/useSquadStore';
import { useThemeStore } from '../../src/store/useThemeStore';
import { useWatchlistStore } from '../../src/store/useWatchlistStore';
import { Game, GameReviewsResponse } from '../../src/types';

const GENRE_FILTERS = ['All', 'Action', 'RPG', 'Shooter', 'Adventure', 'Strategy', 'Racing', 'Indie'];

export default function CanIRunItScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const numColumns = width >= 720 ? 3 : 2;
  const gridCardWidth = Math.max(136, Math.floor((width - 32 - (numColumns - 1) * 10) / numColumns));
  const { setFilterGame } = useSquadStore();
  const {
    pendingGame,
    pendingTab,
    pendingSearchQuery,
    clearPendingGame,
    setPendingSearchQuery,
  } = useGameCatalogStore();
  const { colors, mode } = useThemeStore();
  const { user, guestGamertag, isAuthenticated, requireAuth } = useAuthStore();
  const watchlistItems = useWatchlistStore((s) => s.items);
  const toggleWatchlist = useWatchlistStore((s) => s.toggleWatchlist);
  const {
    blockedUsers,
    reportedKeys,
    hydrateModeration,
    blockUser,
    reportContent,
  } = useModerationStore();

  const [games, setGames] = useState<Game[]>([]);
  const [recMode, setRecMode] = useState<'rig_optimal' | 'well_optimized' | 'all'>('rig_optimal');
  const [recommendedGames, setRecommendedGames] = useState<
    Array<Game & { matchReason?: string; matchPercent?: number; estimatedFps?: number }>
  >([]);
  const [topRatedGames, setTopRatedGames] = useState<Array<Game & { rank?: number }>>([]);
  const [similarGames, setSimilarGames] = useState<
    Array<Game & { similarityReason?: string; matchPercent?: number }>
  >([]);
  const [totalGamesCount, setTotalGamesCount] = useState(0);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [apiConnected, setApiConnected] = useState(false);

  const [search, setSearch] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [probeExpanded, setProbeExpanded] = useState(false);

  // Hardware Catalog & Persistent User PC Rig Profile
  const [cpuCatalog, setCpuCatalog] = useState<Array<{ id: number; modelName: string; tierScore: number }>>([]);
  const [gpuCatalog, setGpuCatalog] = useState<Array<{ id: number; modelName: string; vramGb?: number; tierScore: number }>>([]);

  const {
    cpu: selectedCpu,
    gpu: selectedGpu,
    ramGb,
    hydrateRig,
    saveRig,
  } = useRigStore();

  const [hwPickerType, setHwPickerType] = useState<'cpu' | 'gpu' | null>(null);
  const [customEditMode, setCustomEditMode] = useState(false);
  const [customCpuDraft, setCustomCpuDraft] = useState('');
  const [customGpuDraft, setCustomGpuDraft] = useState('');
  const [customRamDraft, setCustomRamDraft] = useState('16');

  // Selected Game for Detail / Cast / Trailers / Reviews / Clearance Modal
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);
  const [activeModalTab, setActiveModalTab] = useState<'OVERVIEW' | 'REVIEWS' | 'CLEARANCE' | 'SPECS' | 'FIXES'>('OVERVIEW');
  const [copiedParam, setCopiedParam] = useState<string | null>(null);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [isLoadingGameDetail, setIsLoadingGameDetail] = useState(false);

  // User Reviews & 1-10 Star Ratings State
  const [reviewsData, setReviewsData] = useState<GameReviewsResponse | null>(null);
  const [isLoadingReviews, setIsLoadingReviews] = useState(false);
  const [reviewSort, setReviewSort] = useState<'helpful' | 'recent' | 'highest' | 'lowest'>('helpful');
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewRating, setReviewRating] = useState(9);
  const [reviewTitleInput, setReviewTitleInput] = useState('');
  const [reviewContentInput, setReviewContentInput] = useState('');
  const [reviewPlatformInput, setReviewPlatformInput] = useState('PC');
  const [reviewHoursInput, setReviewHoursInput] = useState('');
  const [reviewIsSpoiler, setReviewIsSpoiler] = useState(false);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [revealedSpoilers, setRevealedSpoilers] = useState<Record<number, boolean>>({});

  // Community Contribution Form State inside Overview Tab
  const [showContributeForm, setShowContributeForm] = useState(false);
  const [contribType, setContribType] = useState<'trailer' | 'voice_cast'>('trailer');
  const [trailerTitleInput, setTrailerTitleInput] = useState('');
  const [trailerYoutubeInput, setTrailerYoutubeInput] = useState('');
  const [actorNameInput, setActorNameInput] = useState('');
  const [characterNameInput, setCharacterNameInput] = useState('');
  const [notableWorksInput, setNotableWorksInput] = useState('');
  const [isSubmittingContrib, setIsSubmittingContrib] = useState(false);

  const [evalResult, setEvalResult] = useState<{
    canRun: 'RECOMMENDED' | 'MINIMUM' | 'INSUFFICIENT';
    summary: string;
    estimatedFps: string;
    cpuScore: number;
    gpuScore: number;
  } | null>(null);

  // Hydrate saved PC rig and moderation settings
  useEffect(() => {
    hydrateRig();
    hydrateModeration();
  }, [hydrateRig, hydrateModeration]);

  useEffect(() => {
    setCustomCpuDraft(selectedCpu);
    setCustomGpuDraft(selectedGpu);
    setCustomRamDraft(String(ramGb));
  }, [selectedCpu, selectedGpu, ramGb]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const hw = await calculatorsApi.searchHardware('', 'all');
        if (!mounted) return;
        if (hw.cpus && hw.cpus.length > 0) {
          const mappedCpus = hw.cpus.map((c) => ({
            id: c.id,
            modelName: `${c.brand ? c.brand + ' ' : ''}${c.model}`.trim(),
            tierScore: c.syntheticTier || 75,
          }));
          setCpuCatalog(mappedCpus);
        }
        if (hw.gpus && hw.gpus.length > 0) {
          const mappedGpus = hw.gpus.map((g) => ({
            id: g.id,
            modelName: `${g.brand ? g.brand + ' ' : ''}${g.model}`.trim(),
            vramGb: g.vramMb ? Math.round(g.vramMb / 1024) : 8,
            tierScore: g.syntheticTier || 75,
          }));
          setGpuCatalog(mappedGpus);
        }
      } catch {}
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const fetchCatalog = useCallback(
    async (pageNum = 1, append = false) => {
      if (pageNum === 1) {
        setIsLoading(true);
      } else {
        setIsLoadingMore(true);
      }
      try {
        const res = await gamesApi.listGames({
          page: pageNum,
          limit: 12,
          search: search.trim() || undefined,
          genre: selectedGenre !== 'All' ? selectedGenre : undefined,
        });
        const fetchedGames = res.games || [];
        if (append) {
          setGames((prev) => {
            const existingIds = new Set(prev.map((g) => g.id));
            const uniqueNew = fetchedGames.filter((g) => !existingIds.has(g.id));
            return [...prev, ...uniqueNew];
          });
        } else {
          setGames(fetchedGames);
        }
        setTotalGamesCount(res.total || fetchedGames.length);
        setLastPage(res.lastPage || 1);
        setPage(pageNum);
        setApiConnected(true);
      } catch {
        setApiConnected(false);
      } finally {
        setIsLoading(false);
        setIsLoadingMore(false);
      }
    },
    [search, selectedGenre]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCatalog(1, false);
    }, 180);
    return () => clearTimeout(timer);
  }, [selectedGenre, search, fetchCatalog]);

  // Load GamerBase Top Rated carousel once
  useEffect(() => {
    let mounted = true;
    gamesApi
      .getTopRatedGames(10)
      .then((list) => {
        if (mounted && list.length > 0) setTopRatedGames(list);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  // Load Personalized Rig Recommendations whenever Rig specs or mode changes
  useEffect(() => {
    let mounted = true;
    const cpuTier = estimateHardwareTier(selectedCpu, 'cpu', cpuCatalog);
    const gpuTier = estimateHardwareTier(selectedGpu, 'gpu', gpuCatalog);
    gamesApi
      .getRecommendations({
        mode: recMode,
        gpuTier,
        cpuTier,
        ramGb,
        limit: 8,
      })
      .then((list) => {
        if (mounted) setRecommendedGames(list);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [recMode, selectedCpu, selectedGpu, ramGb, cpuCatalog, gpuCatalog]);

  const handleLoadMore = () => {
    if (!isLoading && !isLoadingMore && page < lastPage) {
      fetchCatalog(page + 1, true);
    }
  };

  const metrics = useMemo(() => {
    const total = totalGamesCount || games.length;
    const deckVerified = games.filter((g) => g.steamDeckStatus === 'Verified').length;
    const shaderCached = games.filter((g) => g.shaderStatus !== 'PSO Compilation').length;
    const vram8GbSafe = games.filter((g) => g.vramSafety === '8GB Safe').length;
    return { total, deckVerified, shaderCached, vram8GbSafe };
  }, [games, totalGamesCount]);

  const loadFullGameDetailsAndClearance = async (
    game: Game,
    cpuName = selectedCpu,
    gpuName = selectedGpu,
    ram = ramGb
  ) => {
    setIsEvaluating(true);
    setIsLoadingGameDetail(true);
    setIsLoadingReviews(true);
    setSimilarGames([]);
    setReviewsData(null);
    setShowReviewForm(false);
    setRevealedSpoilers({});
    try {
      const [fullGame, apiRes, intelRes, simRes, revRes] = await Promise.all([
        gamesApi.getGame(game.slug).catch(() => null),
        gamesApi.checkCompatibility(game.slug, {
          cpu: cpuName,
          gpu: gpuName,
          ramGb: ram,
        }).catch(() => null),
        gamesApi.getOptimizationIntel(game.slug).catch(() => null),
        gamesApi.getSimilarGames(game.slug, 8).catch(() => []),
        gamesApi.getGameReviews(game.slug, reviewSort).catch(() => null),
      ]);

      setSimilarGames(simRes || []);
      if (revRes) setReviewsData(revRes);
      setIsLoadingReviews(false);

      setSelectedGame((prev) => {
        if (!prev || prev.slug !== game.slug) return prev;
        return {
          ...prev,
          ...(fullGame || {}),
          optimizationIntel: intelRes || fullGame?.optimizationIntel || prev.optimizationIntel,
        };
      });

      if (apiRes && typeof apiRes.canRunRec === 'boolean') {
        setEvalResult({
          canRun: apiRes.canRunRec
            ? 'RECOMMENDED'
            : apiRes.canRunMin
              ? 'MINIMUM'
              : 'INSUFFICIENT',
          summary:
            apiRes.summary ||
            `Your ${cpuName} + ${gpuName} (${ram}GB RAM) was tested against ${game.title}.`,
          estimatedFps: apiRes.estimatedFps
            ? `~${apiRes.estimatedFps} FPS (1440p High)`
            : apiRes.canRunRec
              ? '85 - 120+ FPS (1440p High)'
              : '55 - 70 FPS (1080p Med)',
          cpuScore: apiRes.cpuScore || 85,
          gpuScore: apiRes.gpuScore || 85,
        });
        setIsEvaluating(false);
        setIsLoadingGameDetail(false);
        return;
      }
    } catch {
      // Fallback handled below
    }

    setEvalResult({
      canRun: 'RECOMMENDED',
      summary: `Your ${gpuName} + ${cpuName} (${ram}GB RAM) meets Recommended specs for ${game.title}.`,
      estimatedFps: '85 - 115 FPS (1440p High)',
      cpuScore: 88,
      gpuScore: 90,
    });
    setIsEvaluating(false);
    setIsLoadingGameDetail(false);
    setIsLoadingReviews(false);
  };

  const handleChangeReviewSort = async (nextSort: 'helpful' | 'recent' | 'highest' | 'lowest') => {
    setReviewSort(nextSort);
    if (!selectedGame) return;
    setIsLoadingReviews(true);
    try {
      const res = await gamesApi.getGameReviews(selectedGame.slug, nextSort);
      setReviewsData(res);
    } catch {
    } finally {
      setIsLoadingReviews(false);
    }
  };

  const handleSubmitReview = async () => {
    if (!selectedGame) return;
    if (!reviewContentInput.trim()) {
      Alert.alert('Review Needed', 'Please share a brief review before publishing.');
      return;
    }
    try {
      setIsSubmittingReview(true);
      const parsedHours = parseInt(reviewHoursInput, 10);
      const res = await gamesApi.submitGameReview(selectedGame.slug, {
        rating: reviewRating,
        title: reviewTitleInput.trim() || undefined,
        content: reviewContentInput.trim(),
        isSpoiler: reviewIsSpoiler,
        platform: reviewPlatformInput,
        hoursPlayed: !isNaN(parsedHours) && parsedHours >= 0 ? parsedHours : undefined,
      });
      const updatedReviews = await gamesApi.getGameReviews(selectedGame.slug, reviewSort).catch(() => null);
      if (updatedReviews) setReviewsData(updatedReviews);
      if (res?.newGameRating !== undefined) {
        setSelectedGame((prev) =>
          prev
            ? {
                ...prev,
                userRating: Number(res.newGameRating),
                ratingCount: Number(res.newRatingCount || prev.ratingCount || 1),
              }
            : prev
        );
      }
      setShowReviewForm(false);
      setReviewTitleInput('');
      setReviewContentInput('');
      setReviewHoursInput('');
      setReviewIsSpoiler(false);
      Alert.alert('Review Published', 'Your rating and review are now live!');
    } catch (err: any) {
      Alert.alert(
        'Could Not Publish Review',
        err?.response?.data?.error || err?.message || 'Please check your connection and try again.'
      );
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const handleVoteReview = (reviewId: number, isHelpful: boolean) => {
    requireAuth('Sign in to vote on user reviews.', async () => {
      try {
        const res = await gamesApi.voteGameReview(reviewId, isHelpful);
        setReviewsData((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            reviews: prev.reviews.map((r) =>
              r.id === reviewId
                ? {
                    ...r,
                    helpfulCount: res.helpfulCount,
                    unhelpfulCount: res.unhelpfulCount,
                    userVote: res.userVote,
                  }
                : r
            ),
          };
        });
      } catch (err: any) {
        Alert.alert(
          'Vote Not Counted',
          err?.response?.data?.error || 'Could not record your vote.'
        );
      }
    });
  };

  const handleScanClearance = (game: Game) => {
    setSelectedGame(game);
    setShowContributeForm(false);
    setActiveModalTab('CLEARANCE');
    loadFullGameDetailsAndClearance(game);
  };

  const handleViewDetails = (game: Game) => {
    setSelectedGame(game);
    setShowContributeForm(false);
    setActiveModalTab('OVERVIEW');
    loadFullGameDetailsAndClearance(game);
  };

  useEffect(() => {
    if (!pendingGame) return;
    setSelectedGame(pendingGame);
    setShowContributeForm(false);
    setActiveModalTab(pendingTab || 'OVERVIEW');
    loadFullGameDetailsAndClearance(pendingGame);
    clearPendingGame();
  }, [pendingGame, pendingTab, clearPendingGame]);

  useEffect(() => {
    if (!pendingSearchQuery) return;
    setSelectedGenre('All');
    setSearch(pendingSearchQuery);
    setPendingSearchQuery(null);
  }, [pendingSearchQuery, setPendingSearchQuery]);

  const handleFindSquads = (game: Game) => {
    setFilterGame(game.title);
    router.push('/(tabs)/squads');
  };

  const handleWatchTrailer = async (youtubeId: string, title?: string) => {
    const cleanId = (youtubeId || 'dQw4w9WgXcQ').trim();
    const url = cleanId.startsWith('http')
      ? cleanId
      : `https://www.youtube.com/watch?v=${cleanId}`;
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert('Trailer Link', `Open YouTube to watch: ${title || url}`);
    }
  };

  const extractYoutubeId = (raw: string): string => {
    const trimmed = raw.trim();
    const match = trimmed.match(/(?:v=|youtu\.be\/|embed\/)([A-Za-z0-9_-]{6,})/);
    return match ? match[1] : trimmed;
  };

  const handleContributeSubmit = async () => {
    if (!selectedGame) return;
    if (contribType === 'trailer') {
      if (!trailerTitleInput.trim() || !trailerYoutubeInput.trim()) {
        Alert.alert('Missing Info', 'Please enter a trailer title and YouTube URL or Video ID.');
        return;
      }
    } else {
      if (!actorNameInput.trim() || !characterNameInput.trim()) {
        Alert.alert('Missing Info', 'Please enter both the voice actor name and character name.');
        return;
      }
    }

    try {
      setIsSubmittingContrib(true);
      const contributor = user?.username || guestGamertag || 'CommunityMember';
      if (contribType === 'trailer') {
        const ytId = extractYoutubeId(trailerYoutubeInput);
        await gamesApi.contributeIntel(selectedGame.slug, {
          type: 'trailer',
          contributor,
          title: trailerTitleInput.trim(),
          youtubeId: ytId,
          trailerType: 'Community Trailer',
          duration: '2:15',
          resolution: '4K 60fps',
        });
      } else {
        await gamesApi.contributeIntel(selectedGame.slug, {
          type: 'voice_cast',
          contributor,
          actorName: actorNameInput.trim(),
          characterName: characterNameInput.trim(),
          roleType: 'Featured Cast',
          language: 'EN',
          notableWorks: notableWorksInput.trim() || selectedGame.title,
        });
      }

      const refreshed = await gamesApi.getGame(selectedGame.slug);
      setSelectedGame((prev) => (prev ? { ...prev, ...refreshed } : refreshed));
      setShowContributeForm(false);
      setTrailerTitleInput('');
      setTrailerYoutubeInput('');
      setActorNameInput('');
      setCharacterNameInput('');
      setNotableWorksInput('');
      Alert.alert('Contribution Added! 🎉', `Thank you for expanding ${selectedGame.title}!`);
    } catch (e: any) {
      Alert.alert(
        'Could Not Submit',
        e?.response?.data?.message || e?.message || 'Please check your connection and try again.'
      );
    } finally {
      setIsSubmittingContrib(false);
    }
  };

  const copyLaunchParam = async (param: string) => {
    await Clipboard.setStringAsync(param);
    setCopiedParam(param);
    setTimeout(() => setCopiedParam(null), 2000);
  };

  const renderListHeader = () => (
    <View style={styles.listHeaderContainer}>
      {/* 1. Material UI Hero Header */}
      <View
        style={[
          styles.heroBanner,
          {
            backgroundColor: colors.backgroundCard,
            borderColor: mode === 'dark' ? 'rgba(0, 167, 111, 0.25)' : 'rgba(0, 167, 111, 0.28)',
          },
        ]}>
        <LinearGradient
          colors={
            mode === 'dark'
              ? ['rgba(0, 167, 111, 0.16)', 'rgba(0, 120, 103, 0.04)', 'rgba(20, 26, 33, 0)']
              : ['rgba(0, 167, 111, 0.14)', 'rgba(0, 167, 111, 0.03)', 'rgba(255, 255, 255, 0)']
          }
          style={styles.heroGradient}>
          <View style={styles.heroTopRow}>
            <View style={styles.overlineRow}>
              <Ionicons name="game-controller" size={14} color="#00A76F" />
              <Text style={styles.overlineText}>GAME CATALOG, CAST & PC CHECK</Text>
            </View>
            <View
              style={[
                styles.apiStatusBadge,
                {
                  borderColor: apiConnected
                    ? 'rgba(0, 167, 111, 0.45)'
                    : 'rgba(255, 171, 0, 0.45)',
                },
              ]}>
              <View
                style={[
                  styles.apiStatusDot,
                  { backgroundColor: apiConnected ? '#00A76F' : '#FFAB00' },
                ]}
              />
              <Text style={styles.apiStatusText}>
                {apiConnected ? `${metrics.total} GAMES ONLINE` : 'LOADING...'}
              </Text>
            </View>
          </View>

          <Text style={[styles.heroTitle, { color: colors.text }]}>
            Games, Trailers, Cast & Rig Check
          </Text>
          <Text style={[styles.heroSub, { color: colors.textSecondary }]}>
            Watch official YouTube trailers, explore voice cast & characters, and check if your PC runs {metrics.total || '120+'} games smoothly.
          </Text>

          {/* Instant Hardware Selector Toggle Bar */}
          <MaterialRipple
            style={[
              styles.probeToggleBtn,
              {
                backgroundColor: colors.backgroundElevated,
                borderColor: 'rgba(0, 167, 111, 0.32)',
              },
            ]}
            onPress={() => setProbeExpanded(!probeExpanded)}>
            <View style={styles.probeToggleLeft}>
              <View style={styles.probeIconCircle}>
                <Ionicons name="hardware-chip" size={18} color="#FFFFFF" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.probeToggleTitle, { color: colors.text }]}>
                  My PC Hardware Profile
                </Text>
                <Text style={styles.probeToggleSub} numberOfLines={1}>
                  {selectedCpu} • {selectedGpu} • {ramGb}GB RAM
                </Text>
              </View>
            </View>
            <View style={styles.probeConfigureBadge}>
              <Text style={styles.probeConfigureText}>
                {probeExpanded ? 'Hide' : 'Change PC'}
              </Text>
              <Ionicons
                name={probeExpanded ? 'chevron-up' : 'chevron-down'}
                size={15}
                color="#00A76F"
              />
            </View>
          </MaterialRipple>

          {/* Collapsible Hardware Selector */}
          {probeExpanded && (
            <View style={styles.probeExpandedBox}>
              <View style={styles.probeModeHeaderRow}>
                <Text style={[styles.probeSectionLabel, { color: colors.textSecondary, marginTop: 0, marginBottom: 0 }]}>
                  CONFIGURE YOUR RIG
                </Text>
                <MaterialRipple
                  style={[
                    styles.customModeToggleBtn,
                    {
                      backgroundColor: customEditMode
                        ? 'rgba(0, 167, 111, 0.16)'
                        : colors.backgroundElevated,
                      borderColor: customEditMode ? '#00A76F' : colors.border,
                    },
                  ]}
                  onPress={() => setCustomEditMode(!customEditMode)}>
                  <Ionicons
                    name={customEditMode ? 'list-outline' : 'create-outline'}
                    size={13}
                    color={customEditMode ? '#00A76F' : colors.textSecondary}
                  />
                  <Text
                    style={[
                      styles.customModeToggleText,
                      { color: customEditMode ? '#00A76F' : colors.textSecondary },
                    ]}>
                    {customEditMode ? 'Use Search / Presets' : 'Type Custom Specs'}
                  </Text>
                </MaterialRipple>
              </View>

              {customEditMode ? (
                <View style={styles.customRigForm}>
                  <Text style={[styles.probeSectionLabel, { color: colors.textSecondary }]}>
                    CUSTOM PROCESSOR (CPU)
                  </Text>
                  <TextInput
                    style={[
                      styles.customRigInput,
                      {
                        backgroundColor: colors.backgroundElevated,
                        borderColor: colors.border,
                        color: colors.text,
                      },
                    ]}
                    placeholder="e.g. Intel Core i7-13700HX or Ryzen 5 7500F"
                    placeholderTextColor={colors.textMuted}
                    value={customCpuDraft}
                    onChangeText={setCustomCpuDraft}
                  />

                  <Text style={[styles.probeSectionLabel, { color: colors.textSecondary }]}>
                    CUSTOM GRAPHICS CARD (GPU)
                  </Text>
                  <TextInput
                    style={[
                      styles.customRigInput,
                      {
                        backgroundColor: colors.backgroundElevated,
                        borderColor: colors.border,
                        color: colors.text,
                      },
                    ]}
                    placeholder="e.g. NVIDIA RTX 4060 Laptop or Intel Arc B580"
                    placeholderTextColor={colors.textMuted}
                    value={customGpuDraft}
                    onChangeText={setCustomGpuDraft}
                  />

                  <Text style={[styles.probeSectionLabel, { color: colors.textSecondary }]}>
                    CUSTOM SYSTEM MEMORY (RAM IN GB)
                  </Text>
                  <TextInput
                    style={[
                      styles.customRigInput,
                      {
                        backgroundColor: colors.backgroundElevated,
                        borderColor: colors.border,
                        color: colors.text,
                      },
                    ]}
                    placeholder="e.g. 16, 24, 32, 48"
                    placeholderTextColor={colors.textMuted}
                    keyboardType="number-pad"
                    value={customRamDraft}
                    onChangeText={setCustomRamDraft}
                  />

                  <MaterialRipple
                    style={styles.applyCustomRigBtn}
                    onPress={() => {
                      const parsedRam = parseInt(customRamDraft, 10);
                      saveRig(
                        {
                          cpu: customCpuDraft.trim() || selectedCpu,
                          gpu: customGpuDraft.trim() || selectedGpu,
                          ramGb: !isNaN(parsedRam) && parsedRam > 0 ? parsedRam : ramGb,
                        },
                        isAuthenticated
                      );
                      setCustomEditMode(false);
                    }}>
                    <Ionicons name="checkmark-circle" size={16} color="#FFFFFF" />
                    <Text style={styles.applyCustomRigBtnText}>Apply & Save Custom PC</Text>
                  </MaterialRipple>
                </View>
              ) : (
                <>
                  {/* Processor (CPU) Search + Quick Presets */}
                  <View style={styles.probeFieldHeader}>
                    <Text style={[styles.probeSectionLabel, { color: colors.textSecondary }]}>
                      PROCESSOR (CPU)
                    </Text>
                    <MaterialRipple
                      style={styles.probeSearchLink}
                      onPress={() => setHwPickerType('cpu')}>
                      <Ionicons name="search" size={12} color="#00A76F" />
                      <Text style={styles.probeSearchLinkText}>Search All / Custom</Text>
                    </MaterialRipple>
                  </View>

                  <MaterialRipple
                    style={[
                      styles.hwInputSelectBar,
                      {
                        backgroundColor: colors.backgroundElevated,
                        borderColor: 'rgba(0, 167, 111, 0.3)',
                      },
                    ]}
                    onPress={() => setHwPickerType('cpu')}>
                    <Ionicons name="hardware-chip-outline" size={15} color="#00A76F" />
                    <Text style={[styles.hwInputSelectText, { color: colors.text }]} numberOfLines={1}>
                      {selectedCpu}
                    </Text>
                    <Ionicons name="chevron-expand" size={15} color="#00A76F" />
                  </MaterialRipple>

                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.hwScrollRow}>
                    {(() => {
                      const presets =
                        cpuCatalog.length > 0
                          ? cpuCatalog.slice(0, 10)
                          : [
                              { id: 1, modelName: 'Intel Core i5-12400F', tierScore: 60 },
                              { id: 2, modelName: 'AMD Ryzen 5 5600X', tierScore: 65 },
                              { id: 3, modelName: 'AMD Ryzen 7 7800X3D', tierScore: 95 },
                            ];
                      const hasCurrent = presets.some((p) => p.modelName === selectedCpu);
                      const list = hasCurrent
                        ? presets
                        : [{ id: -1, modelName: selectedCpu, tierScore: 65 }, ...presets];
                      return list.map((item) => {
                        const active = selectedCpu === item.modelName;
                        return (
                          <MaterialRipple
                            key={String(item.id) + item.modelName}
                            style={[
                              styles.probeTierChip,
                              { backgroundColor: colors.backgroundElevated, borderColor: colors.border },
                              active && styles.probeTierChipActive,
                            ]}
                            onPress={() => saveRig({ cpu: item.modelName }, isAuthenticated)}>
                            <Text
                              style={[
                                styles.probeTierText,
                                { color: colors.textSecondary },
                                active && styles.probeTierTextActive,
                              ]}>
                              {item.id === -1 ? `★ ${item.modelName}` : item.modelName}
                            </Text>
                          </MaterialRipple>
                        );
                      });
                    })()}
                  </ScrollView>

                  {/* Graphics Card (GPU) Search + Quick Presets */}
                  <View style={styles.probeFieldHeader}>
                    <Text style={[styles.probeSectionLabel, { color: colors.textSecondary }]}>
                      GRAPHICS CARD (GPU)
                    </Text>
                    <MaterialRipple
                      style={styles.probeSearchLink}
                      onPress={() => setHwPickerType('gpu')}>
                      <Ionicons name="search" size={12} color="#00A76F" />
                      <Text style={styles.probeSearchLinkText}>Search All / Custom</Text>
                    </MaterialRipple>
                  </View>

                  <MaterialRipple
                    style={[
                      styles.hwInputSelectBar,
                      {
                        backgroundColor: colors.backgroundElevated,
                        borderColor: 'rgba(0, 167, 111, 0.3)',
                      },
                    ]}
                    onPress={() => setHwPickerType('gpu')}>
                    <Ionicons name="tv-outline" size={15} color="#00A76F" />
                    <Text style={[styles.hwInputSelectText, { color: colors.text }]} numberOfLines={1}>
                      {selectedGpu}
                    </Text>
                    <Ionicons name="chevron-expand" size={15} color="#00A76F" />
                  </MaterialRipple>

                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.hwScrollRow}>
                    {(() => {
                      const presets =
                        gpuCatalog.length > 0
                          ? gpuCatalog.slice(0, 10)
                          : [
                              { id: 1, modelName: 'NVIDIA GeForce GTX 1650', tierScore: 35 },
                              { id: 2, modelName: 'NVIDIA GeForce RTX 3060', tierScore: 65 },
                              { id: 3, modelName: 'NVIDIA GeForce RTX 4070 Super', tierScore: 88 },
                            ];
                      const hasCurrent = presets.some((p) => p.modelName === selectedGpu);
                      const list = hasCurrent
                        ? presets
                        : [{ id: -1, modelName: selectedGpu, tierScore: 65 }, ...presets];
                      return list.map((item) => {
                        const active = selectedGpu === item.modelName;
                        return (
                          <MaterialRipple
                            key={String(item.id) + item.modelName}
                            style={[
                              styles.probeTierChip,
                              { backgroundColor: colors.backgroundElevated, borderColor: colors.border },
                              active && styles.probeTierChipActive,
                            ]}
                            onPress={() => saveRig({ gpu: item.modelName }, isAuthenticated)}>
                            <Text
                              style={[
                                styles.probeTierText,
                                { color: colors.textSecondary },
                                active && styles.probeTierTextActive,
                              ]}>
                              {item.id === -1 ? `★ ${item.modelName}` : item.modelName}
                            </Text>
                          </MaterialRipple>
                        );
                      });
                    })()}
                  </ScrollView>

                  {/* System Memory (RAM) + Custom GB Input */}
                  <Text style={[styles.probeSectionLabel, { color: colors.textSecondary }]}>
                    SYSTEM MEMORY (RAM)
                  </Text>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.hwScrollRow}>
                    {[8, 12, 16, 24, 32, 64].map((gb) => (
                      <MaterialRipple
                        key={gb}
                        style={[
                          styles.probeRamChipInline,
                          { backgroundColor: colors.backgroundElevated, borderColor: colors.border },
                          ramGb === gb && styles.probeTierChipActive,
                        ]}
                        onPress={() => saveRig({ ramGb: gb }, isAuthenticated)}>
                        <Text
                          style={[
                            styles.probeTierText,
                            { color: colors.textSecondary },
                            ramGb === gb && styles.probeTierTextActive,
                          ]}>
                          {gb} GB
                        </Text>
                      </MaterialRipple>
                    ))}
                    {![8, 12, 16, 24, 32, 64].includes(ramGb) && (
                      <View style={[styles.probeRamChipInline, styles.probeTierChipActive]}>
                        <Text style={[styles.probeTierText, styles.probeTierTextActive]}>
                          ★ {ramGb} GB
                        </Text>
                      </View>
                    )}
                  </ScrollView>

                  <View style={styles.inlineCustomRamRow}>
                    <TextInput
                      style={[
                        styles.inlineCustomRamInput,
                        {
                          backgroundColor: colors.backgroundElevated,
                          borderColor: colors.border,
                          color: colors.text,
                        },
                      ]}
                      placeholder="Custom GB (e.g. 48)"
                      placeholderTextColor={colors.textMuted}
                      keyboardType="number-pad"
                      value={customRamDraft}
                      onChangeText={setCustomRamDraft}
                    />
                    <MaterialRipple
                      style={styles.inlineCustomRamBtn}
                      onPress={() => {
                        const parsed = parseInt(customRamDraft, 10);
                        if (!isNaN(parsed) && parsed > 0) {
                          saveRig({ ramGb: parsed }, isAuthenticated);
                        }
                      }}>
                      <Text style={styles.inlineCustomRamBtnText}>Set RAM</Text>
                    </MaterialRipple>
                  </View>
                </>
              )}
            </View>
          )}
        </LinearGradient>
      </View>

      {/* 2. Material UI 4-Metric Summary Grid */}
      <View style={styles.metricsGrid}>
        <View
          style={[
            styles.metricPaper,
            { backgroundColor: colors.backgroundCard, borderColor: colors.border },
          ]}>
          <Text style={[styles.metricValue, { color: colors.text }]}>{metrics.total}</Text>
          <Text style={[styles.metricCaption, { color: colors.textSecondary }]}>🎮 GAMES</Text>
        </View>
        <View
          style={[
            styles.metricPaper,
            { backgroundColor: colors.backgroundCard, borderColor: 'rgba(0, 167, 111, 0.35)' },
          ]}>
          <Text style={[styles.metricValue, { color: '#00A76F' }]}>{metrics.deckVerified}</Text>
          <Text style={[styles.metricCaption, { color: '#00A76F' }]}>🟢 DECK READY</Text>
        </View>
        <View
          style={[
            styles.metricPaper,
            { backgroundColor: colors.backgroundCard, borderColor: 'rgba(0, 184, 217, 0.35)' },
          ]}>
          <Text style={[styles.metricValue, { color: '#00B8D9' }]}>{metrics.vram8GbSafe}</Text>
          <Text style={[styles.metricCaption, { color: '#00B8D9' }]}>🛡️ 8GB SAFE</Text>
        </View>
        <View
          style={[
            styles.metricPaper,
            { backgroundColor: colors.backgroundCard, borderColor: 'rgba(91, 228, 155, 0.35)' },
          ]}>
          <Text style={[styles.metricValue, { color: '#5BE49B' }]}>{metrics.shaderCached}</Text>
          <Text style={[styles.metricCaption, { color: '#5BE49B' }]}>⚡ SMOOTH FPS</Text>
        </View>
      </View>

      {/* 3. Search & Genre Filter Bar (React Native Paper) */}
      <View style={styles.searchSection}>
        <Searchbar
          placeholder="Search games, studios, or genres..."
          value={search}
          onChangeText={setSearch}
          style={{
            backgroundColor: colors.backgroundCard,
            borderRadius: 14,
            borderWidth: 1,
            borderColor: colors.border,
          }}
          inputStyle={{ color: colors.text, fontSize: 14 }}
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.genreFilterScroll}>
          {GENRE_FILTERS.map((genre) => {
            const active = selectedGenre === genre;
            return (
              <PaperChip
                key={genre}
                mode={active ? 'flat' : 'outlined'}
                selected={active}
                onPress={() => setSelectedGenre(genre)}
                style={active ? { backgroundColor: colors.primary } : undefined}
                textStyle={active ? { color: '#FFFFFF', fontWeight: '800' } : undefined}>
                {genre}
              </PaperChip>
            );
          })}
        </ScrollView>
      </View>

      {/* GamerBase Carousels: Personalized Rig Picks & GamerBase Top Rated */}
      {!search.trim() && selectedGenre === 'All' && (
        <>
          {(recommendedGames.length > 0 || games.length > 0) && (
            <View style={styles.carouselSection}>
              <View style={styles.sectionHeaderRow}>
                <View style={styles.sectionHeaderLeft}>
                  <Ionicons name="sparkles-outline" size={16} color="#00A76F" />
                  <Text style={[styles.sectionHeaderTitle, { color: colors.text }]}>
                    Recommended For Your Rig
                  </Text>
                </View>
                <Text style={[styles.sectionHeaderMeta, { color: colors.textSecondary }]}>
                  Swipe →
                </Text>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.recModeRow}>
                {(
                  [
                    { key: 'rig_optimal', label: 'For Your Rig' },
                    { key: 'well_optimized', label: 'Well-Optimized' },
                    { key: 'all', label: 'All Picks' },
                  ] as const
                ).map((chip) => {
                  const active = recMode === chip.key;
                  return (
                    <PaperChip
                      key={chip.key}
                      compact
                      mode={active ? 'flat' : 'outlined'}
                      selected={active}
                      onPress={() => setRecMode(chip.key)}
                      style={active ? { backgroundColor: colors.primaryMuted } : undefined}
                      textStyle={active ? { color: colors.primary, fontWeight: '800' } : undefined}>
                      {chip.label}
                    </PaperChip>
                  );
                })}
              </ScrollView>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.carouselScrollContent}>
                {(recommendedGames.length > 0 ? recommendedGames : games.slice(0, 8)).map(
                  (g: any, idx) => (
                    <GameCard
                      key={`rec-carousel-${g.id || g.slug}`}
                      game={g}
                      index={idx}
                      variant="carousel"
                      matchTag={
                        g.matchPercent
                          ? `${g.matchPercent}% Match`
                          : g.estimatedFps
                            ? `${g.estimatedFps} FPS`
                            : undefined
                      }
                      onScanClearance={handleScanClearance}
                      onViewDetails={handleViewDetails}
                    />
                  )
                )}
              </ScrollView>
            </View>
          )}

          {(topRatedGames.length > 0 || games.length > 0) && (
            <View style={styles.carouselSection}>
              <View style={styles.sectionHeaderRow}>
                <View style={styles.sectionHeaderLeft}>
                  <Ionicons name="trophy-outline" size={16} color="#FFAB00" />
                  <Text style={[styles.sectionHeaderTitle, { color: colors.text }]}>
                    GamerBase Top Rated
                  </Text>
                </View>
                <Text style={[styles.sectionHeaderMeta, { color: colors.textSecondary }]}>
                  Top 10
                </Text>
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.carouselScrollContent}>
                {(topRatedGames.length > 0 ? topRatedGames : games.slice(0, 10)).map(
                  (g: any, idx) => (
                    <GameCard
                      key={`top-carousel-${g.id || g.slug}`}
                      game={g}
                      index={idx}
                      variant="carousel"
                      rank={g.rank || idx + 1}
                      onScanClearance={handleScanClearance}
                      onViewDetails={handleViewDetails}
                    />
                  )
                )}
              </ScrollView>
            </View>
          )}
        </>
      )}

      {/* Grid Section Header */}
      <View style={styles.gridSectionHeader}>
        <Text style={[styles.sectionHeaderTitle, { color: colors.text }]}>
          {selectedGenre === 'All' ? 'Browse PC Catalog' : `${selectedGenre} Games`}
        </Text>
        <Text style={[styles.sectionHeaderMeta, { color: colors.textSecondary }]}>
          {metrics.total || games.length} titles
        </Text>
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        key={`catalog-grid-${numColumns}`}
        data={isLoading ? [] : games}
        numColumns={numColumns}
        keyExtractor={(item) => String(item.id || item.slug)}
        ListHeaderComponent={renderListHeader}
        contentContainerStyle={styles.listContent}
        columnWrapperStyle={styles.gridColumnWrapper}
        showsVerticalScrollIndicator={false}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.4}
        refreshControl={
          <RefreshControl
            refreshing={isLoading && games.length > 0}
            onRefresh={() => fetchCatalog(1, false)}
            tintColor="#00A76F"
            colors={['#00A76F']}
          />
        }
        renderItem={({ item, index }) => (
          <View style={{ width: gridCardWidth }}>
            <GameCard
              game={item}
              index={index}
              variant="grid"
              onScanClearance={handleScanClearance}
              onViewDetails={handleViewDetails}
              onFindSquads={handleFindSquads}
            />
          </View>
        )}
        ListFooterComponent={
          isLoading ? (
            <View style={{ gap: 10 }}>
              <View style={styles.skeletonGridRow}>
                <GameCardSkeleton compact />
                <GameCardSkeleton compact />
              </View>
              <View style={styles.skeletonGridRow}>
                <GameCardSkeleton compact />
                <GameCardSkeleton compact />
              </View>
            </View>
          ) : isLoadingMore ? (
            <View style={styles.skeletonGridRow}>
              <GameCardSkeleton compact />
              <GameCardSkeleton compact />
            </View>
          ) : undefined
        }
        ListEmptyComponent={
          !isLoading ? (
            <View style={styles.emptyBox}>
              <Ionicons name="game-controller-outline" size={42} color={colors.textMuted} />
              <Text style={[styles.emptyTitle, { color: colors.text }]}>
                No matching games found
              </Text>
              <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
                Try clearing your genre filter or searching another title.
              </Text>
            </View>
          ) : undefined
        }
      />

      {/* Full-Screen Material UI Game Detail, Reviews, Cast, Trailers, Specs & Clearance Modal */}
      <Modal
        visible={!!selectedGame}
        animationType="slide"
        transparent={false}
        statusBarTranslucent
        onRequestClose={() => setSelectedGame(null)}>
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.modalSheet,
              { backgroundColor: colors.background, paddingBottom: insets.bottom },
            ]}>
            {selectedGame && (
              <>
                {/* Modal Cover Header (Full-Screen Edge-to-Edge with SafeArea) */}
                <View
                  style={[
                    styles.modalCoverHeader,
                    { paddingTop: Math.max(insets.top, 16) + 52 },
                  ]}>
                  {selectedGame.coverUrl ? (
                    <Image
                      source={{ uri: selectedGame.coverUrl }}
                      style={styles.modalCoverImage}
                    />
                  ) : (
                    <LinearGradient
                      colors={['#141A21', '#1C252E', '#004B50']}
                      style={styles.modalCoverImage}
                    />
                  )}
                  <LinearGradient
                    colors={['rgba(20,26,33,0.35)', 'rgba(20,26,33,0.98)']}
                    style={styles.fullOverlay}
                  />

                  <MaterialRipple
                    style={[
                      styles.modalWatchlistBtn,
                      { top: Math.max(insets.top, 12) + 4 },
                      watchlistItems.some((i) => i.game.slug === selectedGame.slug) &&
                        styles.modalWatchlistBtnSaved,
                    ]}
                    onPress={() => toggleWatchlist(selectedGame, isAuthenticated)}>
                    <Ionicons
                      name={
                        watchlistItems.some((i) => i.game.slug === selectedGame.slug)
                          ? 'bookmark'
                          : 'bookmark-outline'
                      }
                      size={15}
                      color="#FFFFFF"
                    />
                    <Text style={styles.modalWatchlistBtnText}>
                      {watchlistItems.some((i) => i.game.slug === selectedGame.slug)
                        ? 'In Watchlist'
                        : '+ Watchlist'}
                    </Text>
                  </MaterialRipple>

                  <MaterialRipple
                    borderless
                    style={[
                      styles.modalCloseBtn,
                      { top: Math.max(insets.top, 12) + 4 },
                    ]}
                    onPress={() => setSelectedGame(null)}>
                    <Ionicons name="close" size={22} color="#FFFFFF" />
                  </MaterialRipple>

                  <View style={styles.modalTitleOverlay}>
                    <View style={styles.modalBadgesRow}>
                      <Badge
                        label={`★ ${(
                          reviewsData?.stats?.averageRating ||
                          selectedGame.userRating ||
                          8.8
                        ).toFixed(1)}/10`}
                        variant="amber"
                      />
                      <Badge
                        label={`${selectedGame.metacriticScore || 88} METACRITIC`}
                        variant="green"
                      />
                      <Badge
                        label={selectedGame.steamDeckStatus || 'Verified'}
                        variant="emerald"
                      />
                      {selectedGame.releaseYear ? (
                        <Badge label={String(selectedGame.releaseYear)} variant="muted" />
                      ) : null}
                    </View>
                    <Text style={styles.modalGameTitle} numberOfLines={2}>
                      {selectedGame.title}
                    </Text>
                    <Text style={styles.modalGameSub} numberOfLines={2}>
                      {selectedGame.developer || 'Official Studio'} •{' '}
                      {(selectedGame.genres || []).join(' / ')}
                    </Text>
                  </View>
                </View>

                {/* Modal 5-Tab Switcher: Overview | Reviews | Can I Run | Specs | Tips */}
                <View
                  style={[
                    styles.modalTabsBar,
                    { backgroundColor: colors.backgroundCard, borderColor: colors.border },
                  ]}>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.modalTabsContent}>
                    {(
                      [
                        { id: 'OVERVIEW', label: 'Overview', icon: 'film-outline' },
                        {
                          id: 'REVIEWS',
                          label: `Reviews (${reviewsData?.reviews?.length ?? 0})`,
                          icon: 'star-outline',
                        },
                        { id: 'CLEARANCE', label: 'Can I Run', icon: 'speedometer-outline' },
                        { id: 'SPECS', label: 'Specs', icon: 'hardware-chip-outline' },
                        { id: 'FIXES', label: 'Tips', icon: 'construct-outline' },
                      ] as const
                    ).map((tab) => {
                      const active = activeModalTab === tab.id;
                      return (
                        <MaterialRipple
                          key={tab.id}
                          style={[styles.modalTabBtn, active && styles.modalTabBtnActive]}
                          onPress={() => setActiveModalTab(tab.id)}>
                          <Ionicons
                            name={tab.icon}
                            size={14}
                            color={active ? '#00A76F' : colors.textSecondary}
                          />
                          <Text
                            style={[
                              styles.modalTabText,
                              { color: colors.textSecondary },
                              active && styles.modalTabTextActive,
                            ]}
                            numberOfLines={1}>
                            {tab.label}
                          </Text>
                        </MaterialRipple>
                      );
                    })}
                  </ScrollView>
                </View>

                <ScrollView
                  style={styles.modalBodyScroll}
                  contentContainerStyle={{ paddingBottom: 36 }}
                  showsVerticalScrollIndicator={false}>
                  {/* TAB 1: OVERVIEW, YOUTUBE TRAILERS & VOICE CAST */}
                  {activeModalTab === 'OVERVIEW' && (
                    <View>
                      {/* Storyline & Game Overview Card */}
                      <View
                        style={[
                          styles.specSectionCard,
                          { backgroundColor: colors.backgroundCard, borderColor: colors.border },
                        ]}>
                        <View style={styles.sectionHeaderWithAction}>
                          <Text
                            style={[
                              styles.specSectionHeader,
                              { color: '#00A76F', marginBottom: 0, flex: 1, minWidth: 0 },
                            ]}
                            numberOfLines={1}>
                            📖 GAME OVERVIEW
                          </Text>
                          <MaterialRipple
                            style={styles.findSquadMiniBtn}
                            onPress={() => {
                              const gameToFilter = selectedGame;
                              setSelectedGame(null);
                              handleFindSquads(gameToFilter);
                            }}>
                            <Ionicons name="people" size={12} color="#FFFFFF" />
                            <Text style={styles.findSquadMiniBtnText}>Find Squad</Text>
                          </MaterialRipple>
                        </View>

                        <Text style={[styles.overviewDescription, { color: colors.textSecondary }]}>
                          {selectedGame.description ||
                            `${selectedGame.title} is an acclaimed ${(selectedGame.genres || ['Action']).join('/')} experience developed by ${selectedGame.developer || 'Official Studio'}. Explore official YouTube trailers, featured voice cast, and full PC compatibility below.`}
                        </Text>

                        <View style={styles.studioMetaGrid}>
                          <View
                            style={[
                              styles.studioMetaCell,
                              { backgroundColor: colors.backgroundElevated },
                            ]}>
                            <Text style={[styles.studioMetaLabel, { color: colors.textMuted }]}>
                              DEVELOPER
                            </Text>
                            <Text style={[styles.studioMetaValue, { color: colors.text }]} numberOfLines={1}>
                              {selectedGame.developer || 'Official Studio'}
                            </Text>
                          </View>
                          <View
                            style={[
                              styles.studioMetaCell,
                              { backgroundColor: colors.backgroundElevated },
                            ]}>
                            <Text style={[styles.studioMetaLabel, { color: colors.textMuted }]}>
                              PUBLISHER
                            </Text>
                            <Text style={[styles.studioMetaValue, { color: colors.text }]} numberOfLines={1}>
                              {selectedGame.publisher || selectedGame.developer || 'Global Publishing'}
                            </Text>
                          </View>
                          <View
                            style={[
                              styles.studioMetaCell,
                              { backgroundColor: colors.backgroundElevated },
                            ]}>
                            <Text style={[styles.studioMetaLabel, { color: colors.textMuted }]}>
                              PLATFORMS
                            </Text>
                            <Text style={[styles.studioMetaValue, { color: '#00A76F' }]} numberOfLines={1}>
                              {(selectedGame.platforms || ['PC', 'PS5', 'Xbox']).join(', ')}
                            </Text>
                          </View>
                        </View>
                      </View>

                      {/* Official YouTube Trailers Section */}
                      <View
                        style={[
                          styles.specSectionCard,
                          { backgroundColor: colors.backgroundCard, borderColor: colors.border },
                        ]}>
                        <View style={styles.sectionHeaderWithAction}>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1, minWidth: 0 }}>
                            <Ionicons name="logo-youtube" size={16} color="#FF5630" />
                            <Text
                              style={[
                                styles.specSectionHeader,
                                { color: colors.text, marginBottom: 0, flex: 1, minWidth: 0 },
                              ]}
                              numberOfLines={1}>
                              OFFICIAL TRAILERS & GAMEPLAY
                            </Text>
                          </View>
                          {isLoadingGameDetail && (
                            <ActivityIndicator size="small" color="#00A76F" />
                          )}
                        </View>

                        <ScrollView
                          horizontal
                          showsHorizontalScrollIndicator={false}
                          contentContainerStyle={styles.trailersScroll}>
                          {(selectedGame.trailers || []).map((trailer, idx) => {
                            const thumb =
                              trailer.thumbnailUrl ||
                              `https://img.youtube.com/vi/${trailer.youtubeId}/hqdefault.jpg`;
                            return (
                              <MaterialRipple
                                key={trailer.id || `${trailer.youtubeId}-${idx}`}
                                style={[
                                  styles.trailerCard,
                                  {
                                    backgroundColor: colors.backgroundElevated,
                                    borderColor: colors.border,
                                  },
                                ]}
                                onPress={() => handleWatchTrailer(trailer.youtubeId, trailer.title)}>
                                <View style={styles.trailerThumbContainer}>
                                  <Image
                                    source={{ uri: thumb }}
                                    style={styles.trailerThumb}
                                    resizeMode="cover"
                                  />
                                  <LinearGradient
                                    colors={['rgba(0,0,0,0.1)', 'rgba(0,0,0,0.75)']}
                                    style={styles.fullOverlay}
                                  />
                                  <View style={styles.playOverlayCircle}>
                                    <Ionicons name="play" size={20} color="#FFFFFF" />
                                  </View>
                                  {trailer.duration ? (
                                    <View style={styles.durationPill}>
                                      <Text style={styles.durationPillText}>{trailer.duration}</Text>
                                    </View>
                                  ) : null}
                                  {trailer.resolution ? (
                                    <View style={styles.resolutionPill}>
                                      <Text style={styles.resolutionPillText}>{trailer.resolution}</Text>
                                    </View>
                                  ) : null}
                                </View>
                                <View style={styles.trailerCardBody}>
                                  <Text
                                    style={[styles.trailerTitle, { color: colors.text }]}
                                    numberOfLines={1}>
                                    {trailer.title}
                                  </Text>
                                  <View style={styles.trailerMetaRow}>
                                    <Ionicons name="logo-youtube" size={13} color="#FF5630" />
                                    <Text
                                      style={[styles.trailerTypeText, { color: colors.textSecondary }]}
                                      numberOfLines={1}>
                                      {trailer.type || 'Official Trailer'} • Tap to Watch on YouTube
                                    </Text>
                                  </View>
                                </View>
                              </MaterialRipple>
                            );
                          })}
                        </ScrollView>
                      </View>

                      {/* Voice Cast & Characters Section */}
                      <View
                        style={[
                          styles.specSectionCard,
                          { backgroundColor: colors.backgroundCard, borderColor: colors.border },
                        ]}>
                        <View style={styles.sectionHeaderWithAction}>
                          <Text
                            style={[
                              styles.specSectionHeader,
                              { color: '#00A76F', marginBottom: 0, flex: 1, minWidth: 0 },
                            ]}
                            numberOfLines={1}>
                            🎭 VOICE CAST & CHARACTERS
                          </Text>
                          <MaterialRipple
                            style={styles.contributeSmallBtn}
                            onPress={() =>
                              requireAuth(
                                'Sign in to contribute trailers or voice cast members.',
                                () => setShowContributeForm(!showContributeForm)
                              )
                            }>
                            <Ionicons name="add-circle-outline" size={14} color="#00A76F" />
                            <Text style={styles.contributeSmallBtnText}>
                              {showContributeForm ? 'Close' : '+ Contribute'}
                            </Text>
                          </MaterialRipple>
                        </View>

                        {/* Community Contribution Form */}
                        {showContributeForm && (
                          <View
                            style={[
                              styles.contribFormBox,
                              {
                                backgroundColor: colors.backgroundElevated,
                                borderColor: 'rgba(0, 167, 111, 0.35)',
                              },
                            ]}>
                            <View style={styles.contribTypeTabs}>
                              <MaterialRipple
                                style={[
                                  styles.contribTypeBtn,
                                  contribType === 'trailer' && styles.contribTypeBtnActive,
                                ]}
                                onPress={() => setContribType('trailer')}>
                                <Text
                                  style={[
                                    styles.contribTypeText,
                                    { color: colors.textSecondary },
                                    contribType === 'trailer' && { color: '#00A76F', fontWeight: '800' },
                                  ]}
                                  numberOfLines={1}>
                                  🎬 Add Trailer
                                </Text>
                              </MaterialRipple>
                              <MaterialRipple
                                style={[
                                  styles.contribTypeBtn,
                                  contribType === 'voice_cast' && styles.contribTypeBtnActive,
                                ]}
                                onPress={() => setContribType('voice_cast')}>
                                <Text
                                  style={[
                                    styles.contribTypeText,
                                    { color: colors.textSecondary },
                                    contribType === 'voice_cast' && { color: '#00A76F', fontWeight: '800' },
                                  ]}
                                  numberOfLines={1}>
                                  🎙️ Add Voice Actor
                                </Text>
                              </MaterialRipple>
                            </View>

                            {contribType === 'trailer' ? (
                              <>
                                <TextInput
                                  style={[
                                    styles.contribInput,
                                    {
                                      backgroundColor: colors.backgroundCard,
                                      borderColor: colors.border,
                                      color: colors.text,
                                    },
                                  ]}
                                  placeholder="Trailer Title (e.g. Official Launch Trailer)"
                                  placeholderTextColor={colors.textMuted}
                                  value={trailerTitleInput}
                                  onChangeText={setTrailerTitleInput}
                                />
                                <TextInput
                                  style={[
                                    styles.contribInput,
                                    {
                                      backgroundColor: colors.backgroundCard,
                                      borderColor: colors.border,
                                      color: colors.text,
                                    },
                                  ]}
                                  placeholder="YouTube URL or Video ID (e.g. dQw4w9WgXcQ)"
                                  placeholderTextColor={colors.textMuted}
                                  value={trailerYoutubeInput}
                                  onChangeText={setTrailerYoutubeInput}
                                  autoCapitalize="none"
                                />
                              </>
                            ) : (
                              <>
                                <TextInput
                                  style={[
                                    styles.contribInput,
                                    {
                                      backgroundColor: colors.backgroundCard,
                                      borderColor: colors.border,
                                      color: colors.text,
                                    },
                                  ]}
                                  placeholder="Voice Actor Name (e.g. Troy Baker)"
                                  placeholderTextColor={colors.textMuted}
                                  value={actorNameInput}
                                  onChangeText={setActorNameInput}
                                />
                                <TextInput
                                  style={[
                                    styles.contribInput,
                                    {
                                      backgroundColor: colors.backgroundCard,
                                      borderColor: colors.border,
                                      color: colors.text,
                                    },
                                  ]}
                                  placeholder="Character Name (e.g. Joel Miller)"
                                  placeholderTextColor={colors.textMuted}
                                  value={characterNameInput}
                                  onChangeText={setCharacterNameInput}
                                />
                                <TextInput
                                  style={[
                                    styles.contribInput,
                                    {
                                      backgroundColor: colors.backgroundCard,
                                      borderColor: colors.border,
                                      color: colors.text,
                                    },
                                  ]}
                                  placeholder="Notable Works (optional)"
                                  placeholderTextColor={colors.textMuted}
                                  value={notableWorksInput}
                                  onChangeText={setNotableWorksInput}
                                />
                              </>
                            )}

                            <MaterialRipple
                              style={styles.contribSubmitBtn}
                              onPress={handleContributeSubmit}
                              disabled={isSubmittingContrib}>
                              <Text style={styles.contribSubmitText}>
                                {isSubmittingContrib ? 'Submitting...' : 'Submit to Game Page'}
                              </Text>
                            </MaterialRipple>
                          </View>
                        )}

                        <View style={styles.castListContainer}>
                          {(selectedGame.voiceCast || []).map((member, idx) => (
                            <View
                              key={member.id || `${member.actorName}-${idx}`}
                              style={[
                                styles.castCard,
                                {
                                  backgroundColor: colors.backgroundElevated,
                                  borderColor: colors.border,
                                },
                              ]}>
                              <Image
                                source={{
                                  uri:
                                    member.avatarUrl ||
                                    `https://api.dicebear.com/7.x/avataaars/png?seed=${encodeURIComponent(
                                      member.actorName
                                    )}`,
                                }}
                                style={styles.castAvatar}
                              />
                              <View style={{ flex: 1, minWidth: 0 }}>
                                <View style={styles.castNameRow}>
                                  <Text
                                    style={[styles.castActorName, { color: colors.text }]}
                                    numberOfLines={1}>
                                    {member.actorName}
                                  </Text>
                                  <Badge
                                    label={member.roleType || 'Lead'}
                                    variant={
                                      (member.roleType || '').includes('Lead') ? 'green' : 'muted'
                                    }
                                  />
                                </View>
                                <Text style={styles.castCharacterName} numberOfLines={1}>
                                  as {member.characterName}
                                </Text>
                                {member.notableWorks ? (
                                  <Text
                                    style={[styles.castNotableText, { color: colors.textSecondary }]}
                                    numberOfLines={1}>
                                    Known for: {member.notableWorks}
                                  </Text>
                                ) : null}
                              </View>
                            </View>
                          ))}
                        </View>
                      </View>

                      {/* Quick User Reviews & Ratings Preview Card in Overview */}
                      <View
                        style={[
                          styles.specSectionCard,
                          { backgroundColor: colors.backgroundCard, borderColor: colors.border },
                        ]}>
                        <View style={styles.sectionHeaderWithAction}>
                          <Text
                            style={[
                              styles.specSectionHeader,
                              { color: '#FFAB00', marginBottom: 0, flex: 1, minWidth: 0 },
                            ]}
                            numberOfLines={1}>
                            ★ USER RATINGS & REVIEWS
                          </Text>
                          <MaterialRipple
                            style={styles.contributeSmallBtn}
                            onPress={() => setActiveModalTab('REVIEWS')}>
                            <Ionicons name="star" size={13} color="#00A76F" />
                            <Text style={styles.contributeSmallBtnText}>
                              Read & Rate ({reviewsData?.reviews?.length ?? 0})
                            </Text>
                          </MaterialRipple>
                        </View>
                        <View style={styles.overviewRatingPreviewRow}>
                          <View style={styles.overviewScoreBadge}>
                            <Ionicons name="star" size={18} color="#FFAB00" />
                            <Text style={[styles.overviewScoreNum, { color: colors.text }]}>
                              {(
                                reviewsData?.stats?.averageRating ||
                                selectedGame.userRating ||
                                8.8
                              ).toFixed(1)}
                            </Text>
                            <Text style={[styles.overviewScoreMax, { color: colors.textSecondary }]}>
                              / 10
                            </Text>
                          </View>
                          <Text
                            style={[styles.overviewRatingDesc, { color: colors.textSecondary }]}
                            numberOfLines={2}>
                            {reviewsData?.stats?.totalRatings || selectedGame.ratingCount || 0} community ratings • Tap to view reviews or add yours
                          </Text>
                        </View>
                      </View>

                      {/* More Like This Horizontal Poster Carousel */}
                      {similarGames.length > 0 && (
                        <View
                          style={[
                            styles.specSectionCard,
                            { backgroundColor: colors.backgroundCard, borderColor: colors.border },
                          ]}>
                          <View style={styles.sectionHeaderRow}>
                            <View style={styles.sectionHeaderLeft}>
                              <Ionicons name="albums-outline" size={15} color="#00A76F" />
                              <Text style={[styles.specSectionHeader, { color: '#00A76F', marginBottom: 0 }]}>
                                MORE LIKE THIS
                              </Text>
                            </View>
                            <Text style={[styles.sectionHeaderMeta, { color: colors.textSecondary }]}>
                              Swipe →
                            </Text>
                          </View>
                          <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={styles.carouselScrollContent}>
                            {similarGames.map((sim, idx) => (
                              <GameCard
                                key={`sim-${sim.id || sim.slug}`}
                                game={sim}
                                index={idx}
                                variant="carousel"
                                matchTag={sim.similarityReason || (sim.matchPercent ? `${sim.matchPercent}% Match` : undefined)}
                                onScanClearance={handleScanClearance}
                                onViewDetails={handleViewDetails}
                              />
                            ))}
                          </ScrollView>
                        </View>
                      )}
                    </View>
                  )}

                  {/* TAB 2: USER REVIEWS & 1-10 STAR RATINGS */}
                  {activeModalTab === 'REVIEWS' && (
                    <View>
                      {/* Rating Summary & 1-10 Star Distribution Histogram */}
                      <View
                        style={[
                          styles.specSectionCard,
                          { backgroundColor: colors.backgroundCard, borderColor: colors.border },
                        ]}>
                        <View style={styles.sectionHeaderWithAction}>
                          <Text
                            style={[
                              styles.specSectionHeader,
                              { color: '#FFAB00', marginBottom: 0, flex: 1, minWidth: 0 },
                            ]}
                            numberOfLines={1}>
                            ★ GAMERBASE USER RATINGS
                          </Text>
                          <MaterialRipple
                            style={styles.findSquadMiniBtn}
                            onPress={() =>
                              requireAuth(
                                'Sign in to rate and write a review for this game.',
                                () => setShowReviewForm(!showReviewForm)
                              )
                            }>
                            <Ionicons
                              name={showReviewForm ? 'close' : 'star'}
                              size={12}
                              color="#FFFFFF"
                            />
                            <Text style={styles.findSquadMiniBtnText}>
                              {showReviewForm ? 'Close' : '+ Rate & Review'}
                            </Text>
                          </MaterialRipple>
                        </View>

                        <View style={styles.ratingHeroRow}>
                          <View
                            style={[
                              styles.ratingBigBox,
                              {
                                backgroundColor: colors.backgroundElevated,
                                borderColor: colors.border,
                              },
                            ]}>
                            <Ionicons name="star" size={26} color="#FFAB00" />
                            <Text style={[styles.ratingBigNum, { color: colors.text }]}>
                              {(
                                reviewsData?.stats?.averageRating ||
                                selectedGame.userRating ||
                                8.8
                              ).toFixed(1)}
                            </Text>
                            <Text style={[styles.ratingBigSub, { color: colors.textSecondary }]}>
                              out of 10 ({reviewsData?.stats?.totalRatings || selectedGame.ratingCount || 0})
                            </Text>
                          </View>

                          <View style={styles.histogramCol}>
                            {(reviewsData?.histogram?.distribution || []).slice(0, 6).map((row) => (
                              <View key={row.star} style={styles.histRow}>
                                <Text style={[styles.histStarText, { color: colors.textSecondary }]}>
                                  {row.star}★
                                </Text>
                                <View style={styles.histTrack}>
                                  <View
                                    style={[
                                      styles.histFill,
                                      { width: `${Math.min(100, Math.max(0, row.percentage))}%` },
                                    ]}
                                  />
                                </View>
                                <Text style={[styles.histPctText, { color: colors.textMuted }]}>
                                  {row.count}
                                </Text>
                              </View>
                            ))}
                            {(!reviewsData?.histogram?.distribution ||
                              reviewsData.histogram.distribution.length === 0) && (
                              <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
                                Be the first to rate {selectedGame.title} on a 1–10 scale!
                              </Text>
                            )}
                          </View>
                        </View>

                        {/* Interactive 1-10 Star Review Composer */}
                        {showReviewForm && (
                          <View
                            style={[
                              styles.contribFormBox,
                              {
                                marginTop: 14,
                                marginBottom: 0,
                                backgroundColor: colors.backgroundElevated,
                                borderColor: 'rgba(0, 167, 111, 0.35)',
                              },
                            ]}>
                            <Text style={[styles.probeSectionLabel, { color: colors.textSecondary, marginTop: 0 }]}>
                              YOUR RATING: ★ {reviewRating} / 10
                            </Text>
                            <ScrollView
                              horizontal
                              showsHorizontalScrollIndicator={false}
                              contentContainerStyle={{ gap: 6, paddingBottom: 4 }}>
                              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((star) => {
                                const selected = reviewRating === star;
                                return (
                                  <MaterialRipple
                                    key={star}
                                    style={[
                                      styles.starSelectPill,
                                      {
                                        backgroundColor: selected
                                          ? '#00A76F'
                                          : colors.backgroundCard,
                                        borderColor: selected ? '#5BE49B' : colors.border,
                                      },
                                    ]}
                                    onPress={() => setReviewRating(star)}>
                                    <Ionicons
                                      name="star"
                                      size={11}
                                      color={selected ? '#FFFFFF' : '#FFAB00'}
                                    />
                                    <Text
                                      style={[
                                        styles.starSelectText,
                                        { color: selected ? '#FFFFFF' : colors.text },
                                      ]}>
                                      {star}
                                    </Text>
                                  </MaterialRipple>
                                );
                              })}
                            </ScrollView>

                            <TextInput
                              style={[
                                styles.contribInput,
                                {
                                  backgroundColor: colors.backgroundCard,
                                  borderColor: colors.border,
                                  color: colors.text,
                                },
                              ]}
                              placeholder="Review Headline (optional)"
                              placeholderTextColor={colors.textMuted}
                              value={reviewTitleInput}
                              onChangeText={setReviewTitleInput}
                            />

                            <View style={{ flexDirection: 'row', gap: 8 }}>
                              <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                contentContainerStyle={{ gap: 6, alignItems: 'center' }}
                                style={{ flex: 1 }}>
                                {['PC', 'Steam Deck', 'PS5', 'Xbox'].map((plat) => (
                                  <MaterialRipple
                                    key={plat}
                                    style={[
                                      styles.platformSmallChip,
                                      {
                                        backgroundColor:
                                          reviewPlatformInput === plat
                                            ? 'rgba(0, 167, 111, 0.16)'
                                            : colors.backgroundCard,
                                        borderColor:
                                          reviewPlatformInput === plat ? '#00A76F' : colors.border,
                                      },
                                    ]}
                                    onPress={() => setReviewPlatformInput(plat)}>
                                    <Text
                                      style={{
                                        fontSize: 11,
                                        fontWeight: '700',
                                        color:
                                          reviewPlatformInput === plat
                                            ? '#00A76F'
                                            : colors.textSecondary,
                                      }}>
                                      {plat}
                                    </Text>
                                  </MaterialRipple>
                                ))}
                              </ScrollView>
                              <TextInput
                                style={[
                                  styles.contribInput,
                                  {
                                    width: 82,
                                    backgroundColor: colors.backgroundCard,
                                    borderColor: colors.border,
                                    color: colors.text,
                                    textAlign: 'center',
                                  },
                                ]}
                                placeholder="Hours"
                                placeholderTextColor={colors.textMuted}
                                keyboardType="number-pad"
                                value={reviewHoursInput}
                                onChangeText={setReviewHoursInput}
                              />
                            </View>

                            <TextInput
                              style={[
                                styles.contribInput,
                                {
                                  backgroundColor: colors.backgroundCard,
                                  borderColor: colors.border,
                                  color: colors.text,
                                  minHeight: 86,
                                  textAlignVertical: 'top',
                                },
                              ]}
                              multiline
                              placeholder="Share how it runs on your PC, gameplay impressions, and optimization notes..."
                              placeholderTextColor={colors.textMuted}
                              value={reviewContentInput}
                              onChangeText={setReviewContentInput}
                            />

                            <MaterialRipple
                              style={styles.spoilerCheckRow}
                              onPress={() => setReviewIsSpoiler(!reviewIsSpoiler)}>
                              <Ionicons
                                name={reviewIsSpoiler ? 'checkbox' : 'square-outline'}
                                size={18}
                                color={reviewIsSpoiler ? '#FFAB00' : colors.textSecondary}
                              />
                              <Text style={{ color: colors.textSecondary, fontSize: 12, fontWeight: '600' }}>
                                Contains story spoilers
                              </Text>
                            </MaterialRipple>

                            <MaterialRipple
                              style={styles.contribSubmitBtn}
                              onPress={handleSubmitReview}
                              disabled={isSubmittingReview}>
                              <Text style={styles.contribSubmitText}>
                                {isSubmittingReview ? 'Publishing...' : 'Publish Review'}
                              </Text>
                            </MaterialRipple>
                          </View>
                        )}
                      </View>

                      {/* Sort Pills */}
                      <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={{ gap: 8, marginBottom: 12 }}>
                        {(
                          [
                            { id: 'helpful', label: 'Most Helpful' },
                            { id: 'recent', label: 'Recent' },
                            { id: 'highest', label: 'Highest Rated' },
                            { id: 'lowest', label: 'Lowest Rated' },
                          ] as const
                        ).map((opt) => {
                          const active = reviewSort === opt.id;
                          return (
                            <MaterialRipple
                              key={opt.id}
                              style={[
                                styles.recModeChip,
                                { backgroundColor: colors.backgroundCard, borderColor: colors.border },
                                active && styles.recModeChipActive,
                              ]}
                              onPress={() => handleChangeReviewSort(opt.id)}>
                              <Text
                                style={[
                                  styles.recModeText,
                                  { color: colors.textSecondary },
                                  active && styles.recModeTextActive,
                                ]}>
                                {opt.label}
                              </Text>
                            </MaterialRipple>
                          );
                        })}
                      </ScrollView>

                      {/* Reviews List */}
                      {isLoadingReviews ? (
                        <View style={{ paddingVertical: 28, alignItems: 'center', gap: 8 }}>
                          <ActivityIndicator size="small" color="#00A76F" />
                          <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
                            Loading community reviews...
                          </Text>
                        </View>
                      ) : !reviewsData?.reviews || reviewsData.reviews.length === 0 ? (
                        <View
                          style={[
                            styles.specSectionCard,
                            {
                              backgroundColor: colors.backgroundCard,
                              borderColor: colors.border,
                              alignItems: 'center',
                              paddingVertical: 26,
                            },
                          ]}>
                          <Ionicons name="chatbubble-ellipses-outline" size={30} color={colors.textMuted} />
                          <Text style={{ color: colors.text, fontWeight: '800', fontSize: 14, marginTop: 8 }}>
                            No Reviews Yet
                          </Text>
                          <Text style={{ color: colors.textSecondary, fontSize: 12, marginTop: 4, textAlign: 'center' }}>
                            Be the first PC gamer to rate and review {selectedGame.title}.
                          </Text>
                        </View>
                      ) : (
                        (() => {
                          const visibleReviews = reviewsData.reviews.filter((rev) => {
                            const authorKey = (
                              rev.user?.fullName ||
                              rev.user?.username ||
                              `user-${rev.userId}`
                            )
                              .trim()
                              .toLowerCase();
                            return (
                              !blockedUsers.includes(authorKey) &&
                              !reportedKeys.includes(`review:${rev.id}`)
                            );
                          });
                          if (visibleReviews.length === 0) {
                            return (
                              <View
                                style={[
                                  styles.specSectionCard,
                                  {
                                    backgroundColor: colors.backgroundCard,
                                    borderColor: colors.border,
                                    alignItems: 'center',
                                    paddingVertical: 26,
                                  },
                                ]}>
                                <Ionicons name="shield-checkmark-outline" size={28} color="#00A76F" />
                                <Text style={{ color: colors.text, fontWeight: '800', fontSize: 14, marginTop: 8 }}>
                                  No Visible Reviews
                                </Text>
                                <Text style={{ color: colors.textSecondary, fontSize: 12, marginTop: 4, textAlign: 'center' }}>
                                  Reported or blocked content has been hidden from your feed.
                                </Text>
                              </View>
                            );
                          }
                          return visibleReviews.map((rev) => {
                            const authorName = rev.user?.fullName || rev.user?.username || 'GamerBase Member';
                            const authorKey = (rev.user?.fullName || rev.user?.username || `user-${rev.userId}`)
                              .trim()
                              .toLowerCase();
                            const spoilerHidden = Boolean(rev.isSpoiler && !revealedSpoilers[rev.id]);
                            return (
                            <View
                              key={rev.id}
                              style={[
                                styles.specSectionCard,
                                { backgroundColor: colors.backgroundCard, borderColor: colors.border },
                              ]}>
                              <View style={styles.reviewCardHeader}>
                                <View style={styles.reviewAuthorRow}>
                                  {rev.user?.avatarUrl ? (
                                    <Image
                                      source={{ uri: rev.user.avatarUrl }}
                                      style={[styles.reviewAvatar, { backgroundColor: colors.backgroundElevated }]}
                                    />
                                  ) : (
                                    <View style={styles.reviewAvatarFallback}>
                                      <Text style={styles.reviewAvatarFallbackText}>
                                        {authorName.charAt(0).toUpperCase()}
                                      </Text>
                                    </View>
                                  )}
                                  <View style={{ flex: 1, minWidth: 0 }}>
                                    <Text style={[styles.reviewAuthorName, { color: colors.text }]} numberOfLines={1}>
                                      {authorName}
                                    </Text>
                                    <Text style={[styles.reviewMetaSub, { color: colors.textSecondary }]} numberOfLines={1}>
                                      {rev.platform || 'PC'}
                                      {rev.hoursPlayed ? ` • ${rev.hoursPlayed}h played` : ''}
                                      {rev.createdAt ? ` • ${String(rev.createdAt).slice(0, 10)}` : ''}
                                    </Text>
                                  </View>
                                </View>
                                <View style={styles.reviewScorePill}>
                                  <Ionicons name="star" size={12} color="#FFAB00" />
                                  <Text style={styles.reviewScorePillText}>{rev.rating}/10</Text>
                                </View>
                              </View>

                              {rev.title ? (
                                <Text style={[styles.reviewHeadline, { color: colors.text }]}>
                                  {rev.title}
                                </Text>
                              ) : null}

                              {spoilerHidden ? (
                                <MaterialRipple
                                  style={[
                                    styles.spoilerRevealBox,
                                    { backgroundColor: colors.backgroundElevated, borderColor: 'rgba(255, 171, 0, 0.35)' },
                                  ]}
                                  onPress={() =>
                                    setRevealedSpoilers((prev) => ({ ...prev, [rev.id]: true }))
                                  }>
                                  <Ionicons name="warning-outline" size={15} color="#FFAB00" />
                                  <Text style={{ color: '#FFAB00', fontSize: 12, fontWeight: '800' }}>
                                    Contains spoilers — Tap to reveal review
                                  </Text>
                                </MaterialRipple>
                              ) : (
                                <Text style={[styles.reviewBodyText, { color: colors.textSecondary }]}>
                                  {rev.content}
                                </Text>
                              )}

                              <View style={styles.reviewVoteRow}>
                                <MaterialRipple
                                  style={[
                                    styles.reviewVoteBtn,
                                    {
                                      backgroundColor:
                                        rev.userVote === 'helpful'
                                          ? 'rgba(0, 167, 111, 0.16)'
                                          : colors.backgroundElevated,
                                      borderColor:
                                        rev.userVote === 'helpful' ? '#00A76F' : colors.border,
                                    },
                                  ]}
                                  onPress={() => handleVoteReview(rev.id, true)}>
                                  <Ionicons
                                    name="thumbs-up-outline"
                                    size={13}
                                    color={rev.userVote === 'helpful' ? '#00A76F' : colors.textSecondary}
                                  />
                                  <Text
                                    style={[
                                      styles.reviewVoteText,
                                      {
                                        color:
                                          rev.userVote === 'helpful'
                                            ? '#00A76F'
                                            : colors.textSecondary,
                                      },
                                    ]}>
                                    Helpful ({rev.helpfulCount || 0})
                                  </Text>
                                </MaterialRipple>

                                <MaterialRipple
                                  style={[
                                    styles.reviewVoteBtn,
                                    {
                                      backgroundColor:
                                        rev.userVote === 'unhelpful'
                                          ? 'rgba(255, 86, 48, 0.14)'
                                          : colors.backgroundElevated,
                                      borderColor:
                                        rev.userVote === 'unhelpful' ? '#FF5630' : colors.border,
                                    },
                                  ]}
                                  onPress={() => handleVoteReview(rev.id, false)}>
                                  <Ionicons
                                    name="thumbs-down-outline"
                                    size={13}
                                    color={rev.userVote === 'unhelpful' ? '#FF5630' : colors.textSecondary}
                                  />
                                  <Text
                                    style={[
                                      styles.reviewVoteText,
                                      {
                                        color:
                                          rev.userVote === 'unhelpful'
                                            ? '#FF5630'
                                            : colors.textSecondary,
                                      },
                                    ]}>
                                    {rev.unhelpfulCount || 0}
                                  </Text>
                                </MaterialRipple>

                                <View style={{ flex: 1 }} />

                                <MaterialRipple
                                  style={[
                                    styles.reviewVoteBtn,
                                    {
                                      backgroundColor: colors.backgroundElevated,
                                      borderColor: colors.border,
                                    },
                                  ]}
                                  onPress={() =>
                                    Alert.alert(
                                      'Moderate Review',
                                      `Manage content by ${authorName}:`,
                                      [
                                        {
                                          text: 'Report Spam / Abuse',
                                          onPress: async () => {
                                            await reportContent('review', rev.id, 'spam_abuse');
                                            Alert.alert(
                                              'Report Submitted',
                                              'Thank you. This review has been hidden and flagged for review.'
                                            );
                                          },
                                        },
                                        {
                                          text: 'Report Inappropriate Content',
                                          onPress: async () => {
                                            await reportContent('review', rev.id, 'inappropriate');
                                            Alert.alert(
                                              'Report Submitted',
                                              'Thank you. This review has been hidden and flagged for review.'
                                            );
                                          },
                                        },
                                        {
                                          text: `Block ${authorName}`,
                                          style: 'destructive',
                                          onPress: async () => {
                                            await blockUser(authorKey);
                                            Alert.alert(
                                              'User Blocked',
                                              `Reviews and posts from ${authorName} will be hidden.`
                                            );
                                          },
                                        },
                                        { text: 'Cancel', style: 'cancel' },
                                      ]
                                    )
                                  }>
                                  <Ionicons
                                    name="flag-outline"
                                    size={13}
                                    color={colors.textSecondary}
                                  />
                                  <Text style={[styles.reviewVoteText, { color: colors.textSecondary }]}>
                                    Report
                                  </Text>
                                </MaterialRipple>
                              </View>
                            </View>
                          );
                        });
                        })()
                      )}
                    </View>
                  )}

                  {/* TAB 3: CAN I RUN IT (CLEARANCE) */}
                  {activeModalTab === 'CLEARANCE' && (
                    <View>
                      {isEvaluating || !evalResult ? (
                        <View style={{ paddingVertical: 30, alignItems: 'center', gap: 10 }}>
                          <ActivityIndicator size="large" color="#00A76F" />
                          <Text style={{ color: colors.textSecondary, fontWeight: '700' }}>
                            Checking your PC hardware compatibility...
                          </Text>
                        </View>
                      ) : (
                        <View
                          style={[
                            styles.verdictBanner,
                            {
                              backgroundColor: colors.backgroundCard,
                              borderColor:
                                evalResult.canRun === 'RECOMMENDED'
                                  ? '#00A76F'
                                  : evalResult.canRun === 'MINIMUM'
                                    ? '#FFAB00'
                                    : '#FF5630',
                            },
                          ]}>
                          <View style={styles.verdictHeaderRow}>
                            <Ionicons
                              name={
                                evalResult.canRun === 'RECOMMENDED'
                                  ? 'checkmark-done-circle'
                                  : evalResult.canRun === 'MINIMUM'
                                    ? 'alert-circle'
                                    : 'close-circle'
                              }
                              size={28}
                              color={
                                evalResult.canRun === 'RECOMMENDED'
                                  ? '#00A76F'
                                  : evalResult.canRun === 'MINIMUM'
                                    ? '#FFAB00'
                                    : '#FF5630'
                              }
                            />
                            <View style={{ flex: 1 }}>
                              <Text style={[styles.verdictBadgeLabel, { color: colors.text }]}>
                                {evalResult.canRun === 'RECOMMENDED'
                                  ? 'MEETS RECOMMENDED SPECS'
                                  : evalResult.canRun === 'MINIMUM'
                                    ? 'MEETS MINIMUM SPECS'
                                    : 'BELOW MINIMUM SPECS'}
                              </Text>
                              <Text style={styles.verdictFpsEst}>
                                Est. Performance: {evalResult.estimatedFps}
                              </Text>
                            </View>
                          </View>
                          <Text style={[styles.verdictSummary, { color: colors.textSecondary }]}>
                            {evalResult.summary}
                          </Text>

                          {/* CPU & GPU Progress Bars */}
                          <View style={styles.scoreBarsBox}>
                            <View style={styles.scoreBarItem}>
                              <View style={styles.scoreBarLabelRow}>
                                <Text
                                  style={[styles.scoreBarLabel, { color: colors.textSecondary }]}
                                  numberOfLines={1}>
                                  Processor Score ({selectedCpu})
                                </Text>
                                <Text style={[styles.scoreBarValue, { color: colors.text }]}>
                                  {evalResult.cpuScore}%
                                </Text>
                              </View>
                              <View style={styles.scoreTrack}>
                                <View
                                  style={[
                                    styles.scoreFill,
                                    {
                                      width: `${Math.min(evalResult.cpuScore, 100)}%`,
                                      backgroundColor: '#00A76F',
                                    },
                                  ]}
                                />
                              </View>
                            </View>

                            <View style={styles.scoreBarItem}>
                              <View style={styles.scoreBarLabelRow}>
                                <Text
                                  style={[styles.scoreBarLabel, { color: colors.textSecondary }]}
                                  numberOfLines={1}>
                                  Graphics Score ({selectedGpu})
                                </Text>
                                <Text style={[styles.scoreBarValue, { color: colors.text }]}>
                                  {evalResult.gpuScore}%
                                </Text>
                              </View>
                              <View style={styles.scoreTrack}>
                                <View
                                  style={[
                                    styles.scoreFill,
                                    {
                                      width: `${Math.min(evalResult.gpuScore, 100)}%`,
                                      backgroundColor: '#00B8D9',
                                    },
                                  ]}
                                />
                              </View>
                            </View>
                          </View>
                        </View>
                      )}

                      {/* Optimal Display Preset Card */}
                      {selectedGame.optimizationIntel?.recommendedSettings && (
                        <View
                          style={[
                            styles.specSectionCard,
                            { backgroundColor: colors.backgroundCard, borderColor: colors.border },
                          ]}>
                          <Text style={styles.specSectionHeader}>
                            🎯 RECOMMENDED GRAPHICS SETTINGS FOR YOUR PC
                          </Text>
                          <View style={styles.specRowItem}>
                            <Text style={styles.specKey}>Target Resolution</Text>
                            <Text style={[styles.specVal, { color: colors.text }]}>
                              {selectedGame.optimizationIntel.recommendedSettings.resolution ||
                                '1440p'}
                            </Text>
                          </View>
                          <View style={styles.specRowItem}>
                            <Text style={styles.specKey}>Upscaling / Frame Gen</Text>
                            <Text style={[styles.specVal, { color: '#00A76F' }]}>
                              {selectedGame.optimizationIntel.recommendedSettings.dlssFsr ||
                                'DLSS Quality'}
                            </Text>
                          </View>
                          <View style={[styles.specRowItem, { borderBottomWidth: 0 }]}>
                            <Text style={styles.specKey}>Anti-Aliasing</Text>
                            <Text style={[styles.specVal, { color: colors.text }]}>
                              {selectedGame.optimizationIntel.recommendedSettings.antiAliasing ||
                                'TAA High'}
                            </Text>
                          </View>
                        </View>
                      )}
                    </View>
                  )}

                  {/* TAB 3: SYSTEM SPECS & HANDHELD SETTINGS */}
                  {activeModalTab === 'SPECS' && (
                    <View>
                      {selectedGame.recSpecs && (
                        <View
                          style={[
                            styles.specSectionCard,
                            {
                              backgroundColor: colors.backgroundCard,
                              borderColor: 'rgba(0, 167, 111, 0.35)',
                            },
                          ]}>
                          <Text style={[styles.specSectionHeader, { color: '#00A76F' }]}>
                            🟢 RECOMMENDED SYSTEM REQUIREMENTS
                          </Text>
                          <View style={styles.specRowItem}>
                            <Text style={styles.specKey}>Processor (CPU)</Text>
                            <Text style={[styles.specVal, { color: colors.text }]}>
                              {selectedGame.recSpecs.cpu}
                            </Text>
                          </View>
                          <View style={styles.specRowItem}>
                            <Text style={styles.specKey}>Graphics (GPU)</Text>
                            <Text style={[styles.specVal, { color: colors.text }]}>
                              {selectedGame.recSpecs.gpu}
                            </Text>
                          </View>
                          <View style={styles.specRowItem}>
                            <Text style={styles.specKey}>Memory (RAM)</Text>
                            <Text style={[styles.specVal, { color: colors.text }]}>
                              {selectedGame.recSpecs.ram}
                            </Text>
                          </View>
                          <View style={[styles.specRowItem, { borderBottomWidth: 0 }]}>
                            <Text style={styles.specKey}>Storage & DirectX</Text>
                            <Text style={[styles.specVal, { color: colors.text }]}>
                              {selectedGame.recSpecs.storage} •{' '}
                              {selectedGame.recSpecs.directx || 'DX12'}
                            </Text>
                          </View>
                        </View>
                      )}

                      {selectedGame.minSpecs && (
                        <View
                          style={[
                            styles.specSectionCard,
                            { backgroundColor: colors.backgroundCard, borderColor: colors.border },
                          ]}>
                          <Text style={styles.specSectionHeader}>
                            ⚪ MINIMUM SYSTEM REQUIREMENTS
                          </Text>
                          <View style={styles.specRowItem}>
                            <Text style={styles.specKey}>Processor (CPU)</Text>
                            <Text style={[styles.specVal, { color: colors.text }]}>
                              {selectedGame.minSpecs.cpu}
                            </Text>
                          </View>
                          <View style={styles.specRowItem}>
                            <Text style={styles.specKey}>Graphics (GPU)</Text>
                            <Text style={[styles.specVal, { color: colors.text }]}>
                              {selectedGame.minSpecs.gpu}
                            </Text>
                          </View>
                          <View style={styles.specRowItem}>
                            <Text style={styles.specKey}>Memory (RAM)</Text>
                            <Text style={[styles.specVal, { color: colors.text }]}>
                              {selectedGame.minSpecs.ram}
                            </Text>
                          </View>
                          <View style={[styles.specRowItem, { borderBottomWidth: 0 }]}>
                            <Text style={styles.specKey}>Storage</Text>
                            <Text style={[styles.specVal, { color: colors.text }]}>
                              {selectedGame.minSpecs.storage}
                            </Text>
                          </View>
                        </View>
                      )}

                      {/* Handheld Compatibility (Steam Deck & ROG Ally) */}
                      {selectedGame.intel?.handheldIndex && (
                        <View
                          style={[
                            styles.specSectionCard,
                            { backgroundColor: colors.backgroundCard, borderColor: colors.border },
                          ]}>
                          <Text style={[styles.specSectionHeader, { color: '#00B8D9' }]}>
                            🎮 STEAM DECK & ROG ALLY SETTINGS
                          </Text>
                          <View style={styles.specRowItem}>
                            <Text style={styles.specKey}>Steam Deck OLED</Text>
                            <Text style={[styles.specVal, { color: '#00A76F' }]}>
                              {selectedGame.intel.handheldIndex.steamDeckPreset || '800p Medium • 60 FPS'} (
                              {selectedGame.intel.handheldIndex.batteryLifeHours || '2.8 hrs'})
                            </Text>
                          </View>
                          <View style={[styles.specRowItem, { borderBottomWidth: 0 }]}>
                            <Text style={styles.specKey}>ASUS ROG Ally / Legion Go</Text>
                            <Text style={[styles.specVal, { color: colors.text }]}>
                              {selectedGame.intel.handheldIndex.rogAllyPreset || '1080p Medium • 75 FPS'}
                            </Text>
                          </View>
                        </View>
                      )}
                    </View>
                  )}

                  {/* TAB 4: OPTIMIZATION TIPS & LAUNCH PARAMETERS */}
                  {activeModalTab === 'FIXES' && (
                    <View>
                      <View
                        style={[
                          styles.specSectionCard,
                          { backgroundColor: colors.backgroundCard, borderColor: colors.border },
                        ]}>
                        <Text style={[styles.specSectionHeader, { color: '#00A76F' }]}>
                          🛠️ PERFORMANCE & SMOOTHNESS TIPS
                        </Text>
                        {(selectedGame.optimizationIntel?.stutterFixTips || []).map(
                          (tip, idx) => (
                            <View key={idx} style={styles.tipItemRow}>
                              <View style={styles.tipNumberCircle}>
                                <Text style={styles.tipNumberText}>{idx + 1}</Text>
                              </View>
                              <Text style={[styles.tipText, { color: colors.text }]}>{tip}</Text>
                            </View>
                          )
                        )}
                      </View>

                      {selectedGame.optimizationIntel?.launchParameters && (
                        <View
                          style={[
                            styles.specSectionCard,
                            { backgroundColor: colors.backgroundCard, borderColor: colors.border },
                          ]}>
                          <Text style={styles.specSectionHeader}>
                            🚀 STEAM / EPIC LAUNCH OPTIONS (TAP TO COPY)
                          </Text>
                          <View style={styles.launchParamsWrap}>
                            {selectedGame.optimizationIntel.launchParameters.map((param) => (
                              <MaterialRipple
                                key={param}
                                style={[
                                  styles.launchParamChip,
                                  { backgroundColor: colors.backgroundElevated },
                                ]}
                                onPress={() => copyLaunchParam(param)}>
                                <Text style={styles.launchParamCode}>{param}</Text>
                                <Ionicons
                                  name={
                                    copiedParam === param
                                      ? 'checkmark-circle'
                                      : 'copy-outline'
                                  }
                                  size={14}
                                  color="#00A76F"
                                />
                              </MaterialRipple>
                            ))}
                          </View>
                        </View>
                      )}
                    </View>
                  )}
                </ScrollView>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* Searchable CPU / GPU Picker Modal with Custom Free-Text Entry */}
      <SearchSelectModal
        visible={hwPickerType !== null}
        title={hwPickerType === 'cpu' ? 'Select or Enter CPU' : 'Select or Enter GPU'}
        searchPlaceholder={
          hwPickerType === 'cpu'
            ? 'Search CPU or type yours (e.g. i5-13400F, 7500F)...'
            : 'Search GPU or type yours (e.g. Arc B580, RTX 4060)...'
        }
        allowCustomInput
        customInputLabel={hwPickerType === 'cpu' ? 'Use Custom CPU' : 'Use Custom GPU'}
        selectedId={hwPickerType === 'cpu' ? selectedCpu : selectedGpu}
        options={
          hwPickerType === 'cpu'
            ? cpuCatalog.map((c) => ({
                id: c.modelName,
                label: c.modelName,
                sublabel: `Tier Score ${c.tierScore}`,
                icon: 'hardware-chip-outline',
              }))
            : gpuCatalog.map((g) => ({
                id: g.modelName,
                label: g.modelName,
                sublabel: `${g.vramGb || 8}GB VRAM • Tier ${g.tierScore}`,
                icon: 'tv-outline',
              }))
        }
        onSearchAsync={async (q) => {
          if (!hwPickerType) return [];
          const res = await calculatorsApi.searchHardware(q, hwPickerType);
          if (hwPickerType === 'cpu') {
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
        onSelect={(option) => {
          if (hwPickerType === 'cpu') {
            saveRig({ cpu: option.label }, isAuthenticated);
          } else if (hwPickerType === 'gpu') {
            saveRig({ gpu: option.label }, isAuthenticated);
          }
        }}
        onClose={() => setHwPickerType(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 110,
  },
  listHeaderContainer: {
    marginBottom: 12,
  },
  heroBanner: {
    marginTop: 12,
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1,
  },
  heroGradient: {
    padding: 16,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  overlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  overlineText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#00A76F',
    letterSpacing: 1.1,
  },
  apiStatusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(14, 23, 20, 0.82)',
    paddingHorizontal: 8,
    paddingVertical: 3.5,
    borderRadius: 999,
    borderWidth: 1,
  },
  apiStatusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  apiStatusText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#E2F8EE',
    letterSpacing: 0.4,
  },
  heroTitle: {
    fontSize: 21,
    fontWeight: '900',
    letterSpacing: -0.4,
    marginBottom: 4,
  },
  heroSub: {
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 14,
  },
  probeToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  probeToggleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  probeIconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#00A76F',
    alignItems: 'center',
    justifyContent: 'center',
  },
  probeToggleTitle: {
    fontSize: 13,
    fontWeight: '800',
  },
  probeToggleSub: {
    fontSize: 11,
    color: '#00A76F',
    fontWeight: '700',
    marginTop: 1,
  },
  probeConfigureBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0, 167, 111, 0.14)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  probeConfigureText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#00A76F',
  },
  probeExpandedBox: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(145, 158, 171, 0.16)',
  },
  probeModeHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 8,
  },
  customModeToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  customModeToggleText: {
    fontSize: 11,
    fontWeight: '800',
  },
  customRigForm: {
    gap: 4,
  },
  customRigInput: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    fontWeight: '600',
  },
  applyCustomRigBtn: {
    marginTop: 10,
    backgroundColor: '#00A76F',
    borderRadius: 10,
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  applyCustomRigBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '900',
  },
  probeFieldHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  probeSearchLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 6,
  },
  probeSearchLinkText: {
    color: '#00A76F',
    fontSize: 11,
    fontWeight: '800',
  },
  hwInputSelectBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 8,
  },
  hwInputSelectText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
  },
  probeRamChipInline: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
  },
  inlineCustomRamRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  inlineCustomRamInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 7,
    fontSize: 12.5,
    fontWeight: '700',
  },
  inlineCustomRamBtn: {
    backgroundColor: 'rgba(0, 167, 111, 0.16)',
    borderWidth: 1,
    borderColor: '#00A76F',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  inlineCustomRamBtnText: {
    color: '#00A76F',
    fontSize: 12,
    fontWeight: '800',
  },
  probeSectionLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginBottom: 6,
    marginTop: 6,
  },
  hwScrollRow: {
    gap: 8,
    paddingBottom: 6,
  },
  probeTierChip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  probeTierChipActive: {
    backgroundColor: 'rgba(0, 167, 111, 0.16)',
    borderColor: '#00A76F',
  },
  probeTierText: {
    fontSize: 12,
    fontWeight: '700',
  },
  probeTierTextActive: {
    color: '#00A76F',
    fontWeight: '800',
  },
  probeRamRow: {
    flexDirection: 'row',
    gap: 8,
  },
  probeRamChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  metricsGrid: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  metricPaper: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: 'center',
    borderWidth: 1,
  },
  metricValue: {
    fontSize: 18,
    fontWeight: '900',
  },
  metricCaption: {
    fontSize: 8.5,
    fontWeight: '800',
    marginTop: 2,
    letterSpacing: 0.3,
  },
  searchSection: {
    marginTop: 12,
  },
  searchInputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 46,
    borderWidth: 1,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
  },
  genreFilterScroll: {
    paddingTop: 10,
    paddingBottom: 4,
    gap: 8,
  },
  genrePill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  genrePillActive: {
    backgroundColor: '#00A76F',
    borderColor: '#00A76F',
  },
  genrePillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  genrePillTextActive: {
    color: '#FFFFFF',
    fontWeight: '900',
  },
  carouselSection: {
    marginTop: 14,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sectionHeaderTitle: {
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: -0.2,
  },
  sectionHeaderMeta: {
    fontSize: 11,
    fontWeight: '700',
  },
  carouselScrollContent: {
    paddingRight: 8,
    paddingBottom: 4,
  },
  recModeRow: {
    gap: 8,
    paddingBottom: 10,
  },
  recModeChip: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  recModeChipActive: {
    backgroundColor: 'rgba(0, 167, 111, 0.16)',
    borderColor: '#00A76F',
  },
  recModeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  recModeTextActive: {
    color: '#00A76F',
    fontWeight: '800',
  },
  gridSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 16,
    marginBottom: 10,
  },
  gridColumnWrapper: {
    gap: 10,
    justifyContent: 'flex-start',
  },
  skeletonGridRow: {
    flexDirection: 'row',
    gap: 10,
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    marginTop: 10,
  },
  emptySub: {
    fontSize: 13,
    marginTop: 4,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: '#141A21',
  },
  modalSheet: {
    flex: 1,
    width: '100%',
    height: '100%',
    borderRadius: 0,
    maxHeight: '100%',
    borderTopWidth: 0,
    overflow: 'hidden',
  },
  modalCoverHeader: {
    minHeight: 204,
    width: '100%',
    position: 'relative',
    justifyContent: 'flex-end',
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  modalCoverImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  fullOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  modalDragBar: {
    position: 'absolute',
    top: 10,
    alignSelf: 'center',
    width: 42,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
  modalWatchlistBtn: {
    position: 'absolute',
    top: 14,
    right: 58,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 36,
    paddingHorizontal: 12,
    borderRadius: 18,
    backgroundColor: 'rgba(14, 23, 20, 0.82)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  modalWatchlistBtnSaved: {
    backgroundColor: '#00A76F',
    borderColor: '#5BE49B',
  },
  modalWatchlistBtnText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '800',
  },
  modalCloseBtn: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(14, 23, 20, 0.78)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  modalTitleOverlay: {
    gap: 4,
  },
  modalBadgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 4,
  },
  modalGameTitle: {
    fontSize: 20,
    lineHeight: 25,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.4,
  },
  modalGameSub: {
    fontSize: 12,
    color: '#B0BEC5',
    fontWeight: '600',
  },
  modalTabsBar: {
    padding: 5,
    marginHorizontal: 14,
    marginTop: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  modalTabsContent: {
    flexDirection: 'row',
    flexGrow: 1,
    gap: 4,
  },
  modalTabBtn: {
    flexGrow: 1,
    flexShrink: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  modalTabBtnActive: {
    backgroundColor: 'rgba(0, 167, 111, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(0, 167, 111, 0.35)',
  },
  modalTabText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  modalTabTextActive: {
    color: '#00A76F',
    fontWeight: '800',
  },
  modalBodyScroll: {
    paddingHorizontal: 16,
    paddingTop: 14,
  },
  sectionHeaderWithAction: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
    marginBottom: 10,
  },
  findSquadMiniBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
    gap: 4,
    backgroundColor: '#00A76F',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  findSquadMiniBtnText: {
    fontSize: 10.5,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  overviewDescription: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 12,
  },
  studioMetaGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  studioMetaCell: {
    flex: 1,
    minWidth: 0,
    padding: 9,
    borderRadius: 10,
  },
  studioMetaLabel: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.4,
    marginBottom: 2,
  },
  studioMetaValue: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  trailersScroll: {
    gap: 12,
    paddingTop: 4,
  },
  trailerCard: {
    width: 245,
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
  },
  trailerThumbContainer: {
    width: '100%',
    height: 134,
    position: 'relative',
    backgroundColor: '#0B1216',
    alignItems: 'center',
    justifyContent: 'center',
  },
  trailerThumb: {
    width: '100%',
    height: '100%',
  },
  playOverlayCircle: {
    position: 'absolute',
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 86, 48, 0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: 3,
  },
  durationPill: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.8)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  durationPillText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  resolutionPill: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: 'rgba(0, 167, 111, 0.88)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  resolutionPillText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '900',
  },
  trailerCardBody: {
    padding: 10,
  },
  trailerTitle: {
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 4,
  },
  trailerMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  trailerTypeText: {
    flex: 1,
    fontSize: 11,
    fontWeight: '600',
  },
  contributeSmallBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(0, 167, 111, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(0, 167, 111, 0.35)',
  },
  contributeSmallBtnText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#00A76F',
  },
  contribFormBox: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
    gap: 8,
  },
  contribTypeTabs: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 4,
  },
  contribTypeBtn: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(145, 158, 171, 0.25)',
  },
  contribTypeBtnActive: {
    backgroundColor: 'rgba(0, 167, 111, 0.16)',
    borderColor: '#00A76F',
  },
  contribTypeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  contribInput: {
    borderWidth: 1,
    borderRadius: 9,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 12.5,
  },
  contribSubmitBtn: {
    backgroundColor: '#00A76F',
    paddingVertical: 10,
    borderRadius: 9,
    alignItems: 'center',
  },
  contribSubmitText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
  },
  castListContainer: {
    gap: 8,
  },
  castCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
  },
  castAvatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: 'rgba(0, 167, 111, 0.15)',
    borderWidth: 1.5,
    borderColor: '#00A76F',
  },
  castNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  castActorName: {
    flex: 1,
    flexShrink: 1,
    fontSize: 13.5,
    fontWeight: '800',
  },
  castCharacterName: {
    fontSize: 12,
    fontWeight: '700',
    color: '#00A76F',
    marginTop: 1,
  },
  castNotableText: {
    fontSize: 11,
    marginTop: 2,
  },
  verdictBanner: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1.5,
    marginBottom: 14,
  },
  verdictHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 10,
  },
  verdictBadgeLabel: {
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  verdictFpsEst: {
    fontSize: 12,
    fontWeight: '700',
    color: '#00A76F',
    marginTop: 2,
  },
  verdictSummary: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 14,
  },
  scoreBarsBox: {
    gap: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(145, 158, 171, 0.12)',
  },
  scoreBarItem: {
    gap: 5,
  },
  scoreBarLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  scoreBarLabel: {
    flex: 1,
    fontSize: 11,
    fontWeight: '700',
  },
  scoreBarValue: {
    fontSize: 11,
    fontWeight: '800',
  },
  scoreTrack: {
    height: 7,
    backgroundColor: 'rgba(145, 158, 171, 0.2)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  scoreFill: {
    height: '100%',
    borderRadius: 4,
  },
  specSectionCard: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    marginBottom: 14,
  },
  specSectionHeader: {
    fontSize: 11,
    fontWeight: '900',
    color: '#919EAB',
    letterSpacing: 0.8,
    marginBottom: 12,
  },
  specRowItem: {
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(145, 158, 171, 0.1)',
  },
  specKey: {
    fontSize: 11,
    fontWeight: '700',
    color: '#919EAB',
    marginBottom: 3,
  },
  specVal: {
    fontSize: 13,
    fontWeight: '700',
  },
  tipItemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 12,
  },
  tipNumberCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(0, 167, 111, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  tipNumberText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#00A76F',
  },
  tipText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
  },
  launchParamsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  launchParamChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(0, 167, 111, 0.3)',
  },
  launchParamCode: {
    fontSize: 12,
    fontWeight: '800',
    color: '#00A76F',
  },
  overviewRatingPreviewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  overviewScoreBadge: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  overviewScoreNum: {
    fontSize: 20,
    fontWeight: '900',
  },
  overviewScoreMax: {
    fontSize: 12,
    fontWeight: '700',
  },
  overviewRatingDesc: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
  },
  ratingHeroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  ratingBigBox: {
    width: 112,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  ratingBigNum: {
    fontSize: 24,
    fontWeight: '900',
    marginTop: 2,
  },
  ratingBigSub: {
    fontSize: 10.5,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 2,
  },
  histogramCol: {
    flex: 1,
    minWidth: 0,
    gap: 5,
  },
  histRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  histStarText: {
    width: 24,
    fontSize: 10.5,
    fontWeight: '700',
  },
  histTrack: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(145, 158, 171, 0.2)',
    overflow: 'hidden',
  },
  histFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: '#FFAB00',
  },
  histPctText: {
    width: 22,
    fontSize: 10,
    fontWeight: '700',
    textAlign: 'right',
  },
  starSelectPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 9,
    borderWidth: 1,
  },
  starSelectText: {
    fontSize: 12,
    fontWeight: '800',
  },
  platformSmallChip: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
  },
  spoilerCheckRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4,
  },
  reviewCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 8,
  },
  reviewAuthorRow: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  reviewAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
  },
  reviewAvatarFallback: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(0, 167, 111, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reviewAvatarFallbackText: {
    color: '#00A76F',
    fontSize: 14,
    fontWeight: '900',
  },
  reviewAuthorName: {
    fontSize: 13,
    fontWeight: '800',
  },
  reviewMetaSub: {
    fontSize: 11,
    marginTop: 1,
  },
  reviewScorePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255, 171, 0, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255, 171, 0, 0.35)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  reviewScorePillText: {
    color: '#FFAB00',
    fontSize: 11.5,
    fontWeight: '900',
  },
  reviewHeadline: {
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 4,
  },
  reviewBodyText: {
    fontSize: 13,
    lineHeight: 19,
  },
  spoilerRevealBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  reviewVoteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
  },
  reviewVoteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  reviewVoteText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
});
