export interface RigRankDefinition {
  tier: string
  key: string
  minPoints: number
  maxPoints: number | null
  badge: string
  color: string
  description: string
  perks: string[]
}

export const RIG_RANKS: RigRankDefinition[] = [
  {
    tier: 'New Member',
    key: 'silicon_initiate',
    minPoints: 0,
    maxPoints: 99,
    badge: 'New Member',
    color: '#94A3B8',
    description: 'New community member exploring benchmarks and system requirements.',
    perks: ['Vote on community threads', 'Save hardware profiles'],
  },
  {
    tier: 'Member',
    key: 'thermal_apprentice',
    minPoints: 100,
    maxPoints: 249,
    badge: 'Member',
    color: '#38BDF8',
    description: 'Active member sharing hardware specs and game discussions.',
    perks: ['Comment on discussion boards', 'Report DRM status updates'],
  },
  {
    tier: 'Contributor',
    key: 'pc_rig_builder',
    minPoints: 250,
    maxPoints: 499,
    badge: 'Contributor',
    color: '#3B82F6',
    description: 'Contributes PC build notes, settings guides, and compatibility feedback.',
    perks: ['Submit community benchmarks', 'Create optimization threads'],
  },
  {
    tier: 'Regular',
    key: 'telemetry_veteran',
    minPoints: 500,
    maxPoints: 999,
    badge: 'Regular',
    color: '#10B981',
    description: 'Experienced contributor tracking frame pacing and hardware performance.',
    perks: ['Highlight frame pacing guides', 'Verified benchmark badge'],
  },
  {
    tier: 'Verified Tester',
    key: 'benchmark_architect',
    minPoints: 1000,
    maxPoints: 2499,
    badge: 'Verified Tester',
    color: '#4F46E5',
    description: 'Trusted contributor of multi-resolution GPU and CPU benchmark runs.',
    perks: ['Community thread moderation', 'Early access to new features'],
  },
  {
    tier: 'Senior Contributor',
    key: 'silicon_master',
    minPoints: 2500,
    maxPoints: 4999,
    badge: 'Senior Contributor',
    color: '#00A76F',
    description: 'Consistent contributor helping players troubleshoot performance and hardware.',
    perks: ['Featured profile on leaderboard', 'Custom profile badge'],
  },
  {
    tier: 'Top Contributor',
    key: 'rig_overlord',
    minPoints: 5000,
    maxPoints: null,
    badge: 'Top Contributor',
    color: '#F59E0B',
    description: 'Highest-ranked community contributor across benchmarks and optimization guides.',
    perks: ['Leaderboard recognition', 'Senior community privileges'],
  },
]

export class RigRanksService {
  /**
   * Calculate total points & rank tier for a given user activity
   */
  public calculateUserRank(
    benchmarksOrOptions:
      | number
      | {
          benchmarksCount?: number
          solutionsCount?: number
          postsCount?: number
          commentsCount?: number
          karma?: number
        },
    solutionsCount = 0,
    postsCount = 0,
    commentsCount = 0,
    karma = 0
  ) {
    let b = 0
    let s = 0
    let p = 0
    let c = 0
    let k = 0

    if (typeof benchmarksOrOptions === 'object' && benchmarksOrOptions !== null) {
      b = benchmarksOrOptions.benchmarksCount || 0
      s = benchmarksOrOptions.solutionsCount || 0
      p = benchmarksOrOptions.postsCount || 0
      c = benchmarksOrOptions.commentsCount || 0
      k = benchmarksOrOptions.karma || 0
    } else {
      b = Number(benchmarksOrOptions || 0)
      s = solutionsCount
      p = postsCount
      c = commentsCount
      k = karma
    }

    const points =
      Math.max(0, b) * 25 +
      Math.max(0, s) * 20 +
      Math.max(0, p) * 15 +
      Math.max(0, c) * 5 +
      Math.max(0, k) * 2

    let currentRank = RIG_RANKS[0]
    let nextRank: RigRankDefinition | null = RIG_RANKS[1]

    for (let i = 0; i < RIG_RANKS.length; i++) {
      const r = RIG_RANKS[i]
      if (points >= r.minPoints) {
        currentRank = r
        nextRank = i + 1 < RIG_RANKS.length ? RIG_RANKS[i + 1] : null
      } else {
        break
      }
    }

    let progressPercent = 100
    let pointsToNext = 0

    if (nextRank) {
      const tierSpan = nextRank.minPoints - currentRank.minPoints
      const tierPoints = points - currentRank.minPoints
      progressPercent = Math.min(100, Math.max(0, Math.round((tierPoints / tierSpan) * 100)))
      pointsToNext = Math.max(0, nextRank.minPoints - points)
    }

    return {
      points,
      rankTier: currentRank.tier,
      rankKey: currentRank.key,
      rankBadge: currentRank.badge,
      rankColor: currentRank.color,
      description: currentRank.description,
      perks: currentRank.perks,
      nextTier: nextRank ? nextRank.tier : 'Max Level',
      nextTierThreshold: nextRank ? nextRank.minPoints : null,
      pointsToNext,
      progressPercent,
    }
  }

  public getAllRanks() {
    return RIG_RANKS
  }

  public getAllTiers() {
    return RIG_RANKS
  }
}

export const rigRanksService = new RigRanksService()
