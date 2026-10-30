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
    tier: 'Silicon Initiate',
    key: 'silicon_initiate',
    minPoints: 0,
    maxPoints: 99,
    badge: '🌱 Rookie Builder',
    color: '#94A3B8',
    description: 'Entry-level rig builder and telemetry observer.',
    perks: ['Vote on community threads', 'Save hardware profiles'],
  },
  {
    tier: 'Thermal Apprentice',
    key: 'thermal_apprentice',
    minPoints: 100,
    maxPoints: 249,
    badge: '🧊 Thermal Apprentice',
    color: '#38BDF8',
    description: 'Active learner submitting basic hardware specs and gameplay feedback.',
    perks: ['Comment on discussion boards', 'Report DRM status updates'],
  },
  {
    tier: 'PC Rig Builder',
    key: 'pc_rig_builder',
    minPoints: 250,
    maxPoints: 499,
    badge: '🛠️ Rig Builder',
    color: '#3B82F6',
    description: 'Builds, undervolts, and validates custom desktop hardware setups.',
    perks: ['Create discussion threads', 'Submit verified game benchmarks'],
  },
  {
    tier: 'Clock Synchronizer',
    key: 'clock_synchronizer',
    minPoints: 500,
    maxPoints: 999,
    badge: '⚡ Clock Synchronizer',
    color: '#A855F7',
    description: 'Specializes in frametime pacing, 1% low stability, and micro-stutter resolution.',
    perks: ['Highlight verified fix solutions', 'Access advanced bottleneck telemetry'],
  },
  {
    tier: 'Telemetry Veteran',
    key: 'telemetry_veteran',
    minPoints: 1000,
    maxPoints: 2499,
    badge: '📊 Telemetry Veteran',
    color: '#10B981',
    description: 'Regular benchmark provider with verified framerate and thermals telemetry.',
    perks: ['Telemetry submission verification badge', 'Priority DRM peer verification'],
  },
  {
    tier: 'Benchmark Architect',
    key: 'benchmark_architect',
    minPoints: 2500,
    maxPoints: 4999,
    badge: '🏛️ Benchmark Architect',
    color: '#F59E0B',
    description: 'Architect of DirectStorage tests, PCIe throughput benchmarks, and VRAM memory profiling.',
    perks: ['Pin helpful rig fixes', 'Featured benchmark submissions'],
  },
  {
    tier: 'Silicon Master',
    key: 'silicon_master',
    minPoints: 5000,
    maxPoints: 9999,
    badge: '💎 Silicon Master',
    color: '#EC4899',
    description: 'High-credibility hardware analyst and community consensus leader.',
    perks: ['Custom rig showcase badge', 'Direct moderation voting privileges'],
  },
  {
    tier: 'DirectStorage Titan',
    key: 'directstorage_titan',
    minPoints: 10000,
    maxPoints: 19999,
    badge: '🚀 DirectStorage Titan',
    color: '#00F0FF',
    description: 'Elite specialist in GPU decompression, shader compilation caching, and storage architecture.',
    perks: ['Special avatar aura', 'Technical blog publishing access'],
  },
  {
    tier: 'Rig Overlord',
    key: 'rig_overlord',
    minPoints: 20000,
    maxPoints: 49999,
    badge: '👑 Rig Overlord',
    color: '#EAB308',
    description: 'Supreme technical authority in the GamerBase community with mastery of frametimes and DRM consensus.',
    perks: ['Gold leaderboard highlight', 'VIP community board management'],
  },
  {
    tier: 'Apex Legend',
    key: 'apex_legend',
    minPoints: 50000,
    maxPoints: null,
    badge: '🔥 Apex Legend',
    color: '#EF4444',
    description: 'Legendary hardware authority with unmatched telemetry and community impact.',
    perks: ['Permanent Hall of Fame placement', 'Master of Silicon honors'],
  },
]

export class RigRanksService {
  /**
   * Calculate total points & rank tier for a given user activity
   */
  public calculateUserRank(benchmarksCount: number, solutionsCount: number, postsCount: number, commentsCount: number, karma: number) {
    const points =
      Math.max(0, benchmarksCount) * 25 +
      Math.max(0, solutionsCount) * 20 +
      Math.max(0, postsCount) * 15 +
      Math.max(0, commentsCount) * 5 +
      Math.max(0, karma) * 2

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
}

export const rigRanksService = new RigRanksService()
