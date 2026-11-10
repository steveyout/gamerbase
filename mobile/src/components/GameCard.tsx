// GamerBase Material UI Game Card
// Mirrors Web Interface with high-res cover art, 5-star rating,
// hardware compatibility summary rows, and native Animated transitions.

import React, { useEffect, useRef } from 'react';
import { Animated, Image, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { THEME } from '../constants/theme';
import { useThemeStore } from '../store/useThemeStore';
import { Game } from '../types';
import { MaterialRipple } from './MaterialRipple';

interface GameCardProps {
  game: Game;
  index?: number;
  onScanClearance: (game: Game) => void;
  onViewDetails: (game: Game) => void;
  onFindSquads?: (game: Game) => void;
}

export const GameCard: React.FC<GameCardProps> = ({
  game,
  index = 0,
  onScanClearance,
  onViewDetails,
  onFindSquads,
}) => {
  const { colors, isDark } = useThemeStore();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(18)).current;

  useEffect(() => {
    const delay = Math.min(index * 45, 240);
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 280,
        delay,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        delay,
        speed: 18,
        bounciness: 5,
        useNativeDriver: true,
      }),
    ]).start();
  }, [index, fadeAnim, slideAnim]);

  const ratingOutOf10 = Number(game.userRating || 8.8);
  const starsOutOf5 = ratingOutOf10 / 2;
  const metacritic = Number(game.metacriticScore || 88);
  const deckStatus = game.steamDeckStatus || 'Verified';
  const shaderStatus = game.shaderStatus || 'Pre-cached';
  const vramSafety = game.vramSafety || '8GB Safe';

  const getMetacriticColor = (score: number) => {
    if (score >= 85) return '#00E676';
    if (score >= 70) return '#FFAB00';
    return '#FF5630';
  };

  const renderStars = () => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      const iconName =
        starsOutOf5 >= i
          ? 'star'
          : starsOutOf5 >= i - 0.5
            ? 'star-half'
            : 'star-outline';
      stars.push(
        <Ionicons
          key={i}
          name={iconName}
          size={14}
          color="#FFAB00"
          style={{ marginRight: 2 }}
        />
      );
    }
    return stars;
  };

  return (
    <Animated.View
      style={[
        styles.cardWrapper,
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
        {/* 1. High-Res Cover Media Header */}
        <MaterialRipple
          scaleOnPress={false}
          rippleColor="rgba(0, 230, 118, 0.2)"
          onPress={() => onViewDetails(game)}
          style={styles.mediaContainer}
        >
          <Image
            source={{
              uri:
                game.coverUrl ||
                'https://images.igdb.com/igdb/image/upload/t_cover_big/co2m37.jpg',
            }}
            style={styles.coverImage}
            resizeMode="cover"
          />

          {/* Top-to-Bottom Vignette Scrim */}
          <LinearGradient
            colors={[
              'rgba(10, 18, 15, 0.45)',
              'rgba(10, 18, 15, 0.05)',
              'rgba(15, 22, 20, 0.96)',
            ]}
            locations={[0, 0.45, 1]}
            style={styles.mediaGradient}
          />

          {/* Top-Left: Verified Specs & Metacritic Chip */}
          <View style={styles.topLeftOverlay}>
            <View
              style={[
                styles.metacriticBadge,
                { borderColor: getMetacriticColor(metacritic) },
              ]}
            >
              <Text
                style={[
                  styles.metacriticScoreText,
                  { color: getMetacriticColor(metacritic) },
                ]}
              >
                {metacritic}
              </Text>
              <Text style={styles.metacriticLabel}>MC</Text>
            </View>

            <View style={styles.verifiedSpecsPill}>
              <Ionicons name="checkmark-circle" size={13} color="#00E676" />
              <Text style={styles.verifiedSpecsText}>Verified Specs</Text>
            </View>
          </View>

          {/* Top-Right: Trailers & Cast Badge */}
          <View style={styles.igdbLiveChip}>
            <Ionicons name="film-outline" size={11} color="#00F0FF" />
            <Text style={styles.igdbLiveText}>TRAILERS & CAST</Text>
          </View>

          {/* Bottom Overlay on Image: Genres & Studio */}
          <View style={styles.mediaBottomRow}>
            <View style={styles.genreChipsRow}>
              {(game.genres || ['Action', 'RPG']).slice(0, 3).map((genre) => (
                <View key={genre} style={styles.genreChip}>
                  <Text style={styles.genreChipText}>{genre}</Text>
                </View>
              ))}
            </View>
            <Text style={styles.developerText} numberOfLines={1}>
              {game.developer || 'Official Studio'} • {game.releaseYear || 2025}
            </Text>
          </View>
        </MaterialRipple>

        {/* 2. Material UI Card Content */}
        <View style={styles.cardContent}>
          {/* Title & Rating Header */}
          <MaterialRipple
            scaleOnPress={false}
            onPress={() => onViewDetails(game)}
            style={styles.titleTouch}
          >
            <Text style={[styles.gameTitle, { color: colors.text }]} numberOfLines={1}>
              {game.title}
            </Text>
          </MaterialRipple>

          {/* Material UI 5-Star Rating Bar */}
          <View style={styles.ratingRow}>
            <View style={styles.starsContainer}>{renderStars()}</View>
            <Text style={[styles.ratingValueText, { color: colors.text }]}>
              {ratingOutOf10.toFixed(1)}
            </Text>
            <Text style={[styles.ratingCountText, { color: colors.textSecondary }]}>
              ({game.ratingCount || 420} reviews)
            </Text>
            <View style={styles.platformTagsRight}>
              {(game.platforms || ['PC']).slice(0, 2).map((plat) => (
                <View
                  key={plat}
                  style={[
                    styles.platformMiniBadge,
                    {
                      backgroundColor: colors.backgroundElevated,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.platformMiniText, { color: colors.textSecondary }]}>
                    {plat}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* 3. Hardware & Performance Summary Rows */}
          <View
            style={[
              styles.telemetryBox,
              {
                backgroundColor: colors.backgroundSubtle,
                borderColor: colors.border,
              },
            ]}
          >
            <View style={[styles.telemetryRow, { borderBottomColor: colors.border }]}>
              <View style={styles.telemetryLabelGroup}>
                <Ionicons name="hardware-chip-outline" size={13} color={colors.textSecondary} />
                <Text style={[styles.telemetryLabel, { color: colors.textSecondary }]}>
                  Rec. GPU:
                </Text>
              </View>
              <Text
                style={[styles.telemetryValueHighlight, { color: colors.text }]}
                numberOfLines={1}
              >
                {game.recSpecs?.gpu?.split('/')[0]?.trim() || 'GeForce RTX 3070'}
              </Text>
            </View>

            <View style={[styles.telemetryRow, { borderBottomColor: colors.border }]}>
              <View style={styles.telemetryLabelGroup}>
                <Ionicons name="game-controller-outline" size={13} color={colors.textSecondary} />
                <Text style={[styles.telemetryLabel, { color: colors.textSecondary }]}>
                  Handheld:
                </Text>
              </View>
              <View style={styles.telemetryStatusBadge}>
                <View
                  style={[
                    styles.statusDot,
                    {
                      backgroundColor:
                        deckStatus === 'Verified' ? '#00E676' : '#FFAB00',
                    },
                  ]}
                />
                <Text
                  style={[
                    styles.telemetryStatusText,
                    {
                      color:
                        deckStatus === 'Verified'
                          ? isDark
                            ? '#00E676'
                            : '#007867'
                          : '#FFAB00',
                    },
                  ]}
                >
                  {deckStatus} (60 FPS)
                </Text>
              </View>
            </View>

            <View style={[styles.telemetryRow, { borderBottomColor: colors.border }]}>
              <View style={styles.telemetryLabelGroup}>
                <Ionicons name="pulse-outline" size={13} color={colors.textSecondary} />
                <Text style={[styles.telemetryLabel, { color: colors.textSecondary }]}>
                  Frame Pacing:
                </Text>
              </View>
              <Text
                style={[
                  styles.telemetryStatusText,
                  {
                    color:
                      shaderStatus === 'Pre-cached' || shaderStatus === 'Smooth'
                        ? '#10B981'
                        : '#FFAB00',
                  },
                ]}
              >
                {shaderStatus}
              </Text>
            </View>

            <View style={[styles.telemetryRow, { borderBottomWidth: 0, paddingBottom: 0 }]}>
              <View style={styles.telemetryLabelGroup}>
                <Ionicons name="speedometer-outline" size={13} color={colors.textSecondary} />
                <Text style={[styles.telemetryLabel, { color: colors.textSecondary }]}>
                  Memory Fit:
                </Text>
              </View>
              <Text style={[styles.telemetryStatusText, { color: '#00B8D9' }]}>
                {vramSafety} • {game.recSpecs?.ram || '16 GB RAM'}
              </Text>
            </View>
          </View>

          {/* 4. Material Action Buttons Row */}
          <View style={styles.actionsRow}>
            <MaterialRipple
              rippleColor="rgba(255, 255, 255, 0.3)"
              style={styles.primaryActionBtn}
              onPress={() => onScanClearance(game)}
            >
              <LinearGradient
                colors={['#00E676', '#00A76F', '#007867']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.primaryBtnGradient}
              >
                <Ionicons name="speedometer" size={16} color="#051A10" />
                <Text style={styles.primaryBtnText}>Can I Run It</Text>
              </LinearGradient>
            </MaterialRipple>

            <MaterialRipple
              style={styles.secondaryIconBtn}
              onPress={() => onViewDetails(game)}
            >
              <Ionicons name="film-outline" size={16} color="#00E676" />
              <Text style={[styles.secondaryBtnText, { color: colors.primary }]}>
                Details & Cast
              </Text>
            </MaterialRipple>

            {onFindSquads && (
              <MaterialRipple
                style={styles.secondaryIconBtn}
                onPress={() => onFindSquads(game)}
              >
                <Ionicons name="people-outline" size={17} color={colors.primary} />
              </MaterialRipple>
            )}
          </View>
        </View>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  cardWrapper: {
    marginBottom: 16,
  },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
    ...THEME.shadows.card,
  },
  mediaContainer: {
    height: 196,
    width: '100%',
    position: 'relative',
    backgroundColor: '#0E161B',
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  mediaGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  topLeftOverlay: {
    position: 'absolute',
    top: 12,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  metacriticBadge: {
    flexDirection: 'row',
    alignItems: 'baseline',
    backgroundColor: 'rgba(14, 23, 20, 0.88)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1.5,
    gap: 3,
  },
  metacriticScoreText: {
    fontSize: 13,
    fontWeight: '900',
  },
  metacriticLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: '#919EAB',
  },
  verifiedSpecsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(14, 23, 20, 0.84)',
    paddingHorizontal: 9,
    paddingVertical: 4.5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.35)',
  },
  verifiedSpecsText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#E2F8EE',
    letterSpacing: 0.3,
  },
  igdbLiveChip: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(14, 23, 20, 0.86)',
    paddingHorizontal: 9,
    paddingVertical: 4.5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(0, 240, 255, 0.45)',
  },
  igdbLiveText: {
    fontSize: 9,
    fontWeight: '900',
    color: '#00F0FF',
    letterSpacing: 0.5,
  },
  mediaBottomRow: {
    position: 'absolute',
    bottom: 10,
    left: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  genreChipsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 1,
  },
  genreChip: {
    backgroundColor: 'rgba(0, 167, 111, 0.28)',
    borderWidth: 1,
    borderColor: 'rgba(91, 228, 155, 0.4)',
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 6,
  },
  genreChipText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#C8FAD6',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  developerText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#B0BEC5',
    marginLeft: 8,
  },
  cardContent: {
    padding: 16,
  },
  titleTouch: {
    borderRadius: 6,
    marginBottom: 6,
  },
  gameTitle: {
    fontSize: 19,
    fontWeight: '900',
    letterSpacing: -0.3,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  starsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 6,
  },
  ratingValueText: {
    fontSize: 13,
    fontWeight: '800',
    marginRight: 4,
  },
  ratingCountText: {
    fontSize: 11,
    fontWeight: '500',
  },
  platformTagsRight: {
    marginLeft: 'auto',
    flexDirection: 'row',
    gap: 4,
  },
  platformMiniBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
  },
  platformMiniText: {
    fontSize: 9,
    fontWeight: '700',
  },
  telemetryBox: {
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    marginBottom: 14,
    gap: 8,
  },
  telemetryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 7,
    borderBottomWidth: 1,
  },
  telemetryLabelGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  telemetryLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  telemetryValueHighlight: {
    fontSize: 12,
    fontWeight: '800',
    maxWidth: '58%',
  },
  telemetryStatusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  telemetryStatusText: {
    fontSize: 12,
    fontWeight: '800',
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  primaryActionBtn: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  primaryBtnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 11,
    paddingHorizontal: 14,
    gap: 7,
  },
  primaryBtnText: {
    fontSize: 13,
    fontWeight: '900',
    color: '#051A10',
    letterSpacing: 0.2,
  },
  secondaryIconBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(0, 230, 118, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.28)',
  },
  secondaryBtnText: {
    fontSize: 11.5,
    fontWeight: '800',
  },
});
