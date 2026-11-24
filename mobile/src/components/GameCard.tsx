// GamerBase Material Design 3 Game Poster Card
// Compact portrait card with GamerBase Watchlist ribbon, rank/match badges,
// and support for both multi-column grids ('grid') and horizontal carousels ('carousel').

import React, { useEffect, useRef } from 'react';
import { Animated, Image, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { THEME } from '../constants/theme';
import { useAuthStore } from '../store/useAuthStore';
import { useThemeStore } from '../store/useThemeStore';
import { useWatchlistStore } from '../store/useWatchlistStore';
import { Game } from '../types';
import { MaterialRipple } from './MaterialRipple';

interface GameCardProps {
  game: Game;
  index?: number;
  variant?: 'grid' | 'carousel';
  rank?: number;
  matchTag?: string;
  onScanClearance: (game: Game) => void;
  onViewDetails: (game: Game) => void;
  onFindSquads?: (game: Game) => void;
}

export const GameCard: React.FC<GameCardProps> = ({
  game,
  index = 0,
  variant = 'grid',
  rank,
  matchTag,
  onScanClearance,
  onViewDetails,
}) => {
  const { colors, isDark } = useThemeStore();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isSaved = useWatchlistStore((s) => s.items.some((i) => i.game.slug === game.slug));
  const toggleWatchlist = useWatchlistStore((s) => s.toggleWatchlist);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(12)).current;

  useEffect(() => {
    const delay = Math.min(index * 30, 180);
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 240,
        delay,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        delay,
        speed: 20,
        bounciness: 4,
        useNativeDriver: true,
      }),
    ]).start();
  }, [index, fadeAnim, slideAnim]);

  const ratingOutOf10 = Number(game.userRating || 8.8);
  const metacritic = Number(game.metacriticScore || 88);
  const deckStatus = game.steamDeckStatus || 'Verified';
  const primaryGenre = (game.genres && game.genres[0]) || 'Action';
  const shortGpu = (game.recSpecs?.gpu || 'RTX 3070')
    .replace(/NVIDIA\s+GeForce\s+/i, '')
    .replace(/AMD\s+Radeon\s+/i, '')
    .split('/')[0]
    .trim();

  const getMetacriticColor = (score: number) => {
    if (score >= 85) return colors.emerald;
    if (score >= 70) return colors.amber;
    return colors.crimson;
  };

  const isCarousel = variant === 'carousel';

  return (
    <Animated.View
      style={[
        isCarousel ? styles.carouselWrapper : styles.gridWrapper,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      <View
        style={[
          styles.card,
          {
            backgroundColor: colors.backgroundCard,
            borderColor: colors.border,
          },
        ]}
      >
        {/* 1. Portrait Cover Art */}
        <MaterialRipple
          scaleOnPress={false}
          rippleColor="rgba(0, 167, 111, 0.2)"
          onPress={() => onViewDetails(game)}
          style={[
            isCarousel ? styles.carouselMedia : styles.gridMedia,
            { backgroundColor: colors.backgroundSubtle },
          ]}
        >
          {game.coverUrl ? (
            <Image
              source={{ uri: game.coverUrl }}
              style={styles.coverImage}
              resizeMode="cover"
            />
          ) : (
            <LinearGradient
              colors={['#141A21', '#1C252E', '#004B50']}
              style={[styles.coverImage, styles.coverPlaceholder]}
            >
              <Ionicons name="game-controller-outline" size={26} color="#5BE49B" />
              <Text style={styles.coverPlaceholderTitle} numberOfLines={2}>
                {game.title}
              </Text>
            </LinearGradient>
          )}

          {/* Top & Bottom Contrast Vignette */}
          <LinearGradient
            colors={[
              'rgba(20, 26, 33, 0.56)',
              'rgba(20, 26, 33, 0.04)',
              'rgba(20, 26, 33, 0.94)',
            ]}
            locations={[0, 0.45, 1]}
            style={styles.mediaGradient}
          />

          {/* Top-Left: GamerBase Watchlist Ribbon */}
          <MaterialRipple
            borderless
            rippleColor="rgba(255, 255, 255, 0.35)"
            style={[
              styles.watchlistRibbon,
              isSaved ? styles.watchlistRibbonSaved : styles.watchlistRibbonUnsaved,
            ]}
            onPress={() => toggleWatchlist(game, isAuthenticated)}
          >
            <Ionicons
              name={isSaved ? 'checkmark' : 'add'}
              size={15}
              color="#FFFFFF"
            />
          </MaterialRipple>

          {/* Top-Right: Star Score + Metacritic Chip */}
          <View style={styles.topRightBadges}>
            <View style={styles.ratingPill}>
              <Ionicons name="star" size={10.5} color="#FFAB00" />
              <Text style={styles.ratingPillText}>{ratingOutOf10.toFixed(1)}</Text>
            </View>

            <View
              style={[
                styles.mcChip,
                { borderColor: getMetacriticColor(metacritic) },
              ]}
            >
              <Text
                style={[
                  styles.mcText,
                  { color: getMetacriticColor(metacritic) },
                ]}
              >
                {metacritic}
              </Text>
            </View>
          </View>

          {/* Optional Rank Badge (#1, #2...) or Match Tag on Poster */}
          {(rank !== undefined || matchTag) && (
            <View style={styles.highlightBadgeWrap}>
              {rank !== undefined ? (
                <View
                  style={[
                    styles.rankBadge,
                    rank <= 3 && styles.rankBadgeTop3,
                  ]}
                >
                  <Text
                    style={[
                      styles.rankBadgeText,
                      rank <= 3 && styles.rankBadgeTextTop3,
                    ]}
                  >
                    #{rank}
                  </Text>
                </View>
              ) : null}
              {matchTag ? (
                <View style={styles.matchTagPill}>
                  <Text style={styles.matchTagText} numberOfLines={1}>
                    {matchTag}
                  </Text>
                </View>
              ) : null}
            </View>
          )}

          {/* Bottom Overlay: Genre + Year */}
          <View style={styles.mediaBottomOverlay}>
            <View style={styles.genreBadge}>
              <Text style={styles.genreBadgeText} numberOfLines={1}>
                {primaryGenre}
              </Text>
            </View>
            <Text style={styles.yearText}>{game.releaseYear || 2025}</Text>
          </View>
        </MaterialRipple>

        {/* 2. Compact Material 3 Footer */}
        <View style={styles.cardBody}>
          <MaterialRipple
            scaleOnPress={false}
            onPress={() => onViewDetails(game)}
            style={styles.titleTouch}
          >
            <Text
              style={[styles.gameTitle, { color: colors.text }]}
              numberOfLines={2}
            >
              {game.title}
            </Text>
          </MaterialRipple>

          {/* Compact 1-Line Spec & Deck Status */}
          <View style={styles.metaLine}>
            <View
              style={[
                styles.deckDot,
                {
                  backgroundColor:
                    deckStatus === 'Verified' ? colors.primary : colors.amber,
                },
              ]}
            />
            <Text
              style={[styles.metaLineText, { color: colors.textSecondary }]}
              numberOfLines={1}
            >
              {deckStatus} • {shortGpu}
            </Text>
          </View>

          {/* Compact Action Row */}
          <View style={styles.footerActions}>
            <MaterialRipple
              rippleColor="rgba(255, 255, 255, 0.3)"
              style={styles.scanBtn}
              onPress={() => onScanClearance(game)}
            >
              <LinearGradient
                colors={['#00A76F', '#007867']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.scanBtnGradient}
              >
                <Ionicons name="speedometer-outline" size={13} color="#FFFFFF" />
                <Text style={styles.scanBtnText} numberOfLines={1}>
                  Can I Run
                </Text>
              </LinearGradient>
            </MaterialRipple>

            <MaterialRipple
              style={[
                styles.infoBtn,
                {
                  backgroundColor: colors.primaryMuted,
                  borderColor: 'rgba(0, 167, 111, 0.32)',
                },
              ]}
              onPress={() => onViewDetails(game)}
            >
              <Ionicons
                name="film-outline"
                size={14}
                color={isDark ? colors.primaryLight : colors.primary}
              />
            </MaterialRipple>
          </View>
        </View>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  gridWrapper: {
    flex: 1,
    marginBottom: 12,
  },
  carouselWrapper: {
    width: 146,
    marginRight: 10,
  },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
    ...THEME.shadows.card,
  },
  gridMedia: {
    width: '100%',
    aspectRatio: 0.74,
    position: 'relative',
  },
  carouselMedia: {
    width: '100%',
    height: 192,
    position: 'relative',
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  coverPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    gap: 6,
  },
  coverPlaceholderTitle: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
    textAlign: 'center',
  },
  mediaGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  watchlistRibbon: {
    position: 'absolute',
    top: 0,
    left: 8,
    width: 26,
    height: 34,
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 4,
    borderWidth: 1,
    borderTopWidth: 0,
  },
  watchlistRibbonUnsaved: {
    backgroundColor: 'rgba(20, 26, 33, 0.84)',
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  watchlistRibbonSaved: {
    backgroundColor: '#00A76F',
    borderColor: '#5BE49B',
  },
  topRightBadges: {
    position: 'absolute',
    top: 7,
    right: 7,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(20, 26, 33, 0.86)',
    paddingHorizontal: 5.5,
    paddingVertical: 2.5,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 171, 0, 0.38)',
  },
  ratingPillText: {
    fontSize: 10.5,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  mcChip: {
    backgroundColor: 'rgba(20, 26, 33, 0.88)',
    paddingHorizontal: 5.5,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1.2,
  },
  mcText: {
    fontSize: 10.5,
    fontWeight: '900',
  },
  highlightBadgeWrap: {
    position: 'absolute',
    bottom: 32,
    left: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rankBadge: {
    backgroundColor: 'rgba(20, 26, 33, 0.9)',
    borderColor: 'rgba(255, 255, 255, 0.25)',
    borderWidth: 1,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
  },
  rankBadgeTop3: {
    backgroundColor: '#FFAB00',
    borderColor: '#FFD666',
  },
  rankBadgeText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  rankBadgeTextTop3: {
    color: '#1C252E',
  },
  matchTagPill: {
    backgroundColor: 'rgba(0, 167, 111, 0.92)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
    flexShrink: 1,
  },
  matchTagText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  mediaBottomOverlay: {
    position: 'absolute',
    bottom: 7,
    left: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4,
  },
  genreBadge: {
    backgroundColor: 'rgba(0, 167, 111, 0.32)',
    borderWidth: 1,
    borderColor: 'rgba(91, 228, 155, 0.4)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
    flexShrink: 1,
  },
  genreBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#C8FAD6',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  yearText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#DFE3E8',
  },
  cardBody: {
    padding: 10,
    gap: 6,
  },
  titleTouch: {
    minHeight: 34,
    justifyContent: 'center',
  },
  gameTitle: {
    fontSize: 13,
    fontWeight: '800',
    lineHeight: 17,
    letterSpacing: -0.2,
  },
  metaLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  deckDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    flexShrink: 0,
  },
  metaLineText: {
    fontSize: 10.5,
    fontWeight: '600',
    flex: 1,
  },
  footerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  scanBtn: {
    flex: 1,
    borderRadius: 9,
    overflow: 'hidden',
  },
  scanBtnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    paddingHorizontal: 8,
    gap: 4,
  },
  scanBtnText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  infoBtn: {
    width: 30,
    height: 29,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
