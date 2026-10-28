import BenchmarkSubmission from '#models/benchmark_submission'
import { redisService } from '#services/redis_service'

export interface AggregatedPresetMetrics {
  sampleCount: number
  avgFps: number
  medianFps: number
  minFps1Percent: number
  minFps01Percent: number
  stdDeviation: number
  fpsRange: [number, number]
}

export interface GameBenchmarkReport {
  gameId: number
  totalSubmissions: number
  resolutions: {
    [resolution: string]: {
      [preset: string]: AggregatedPresetMetrics
    }
  }
}

export class BenchmarkAggregatorService {
  /**
   * Computes statistical aggregates for a game's crowdsourced benchmarks.
   * Caches results in Redis with a 15-minute TTL.
   */
  public static async getAggregatesForGame(gameId: number): Promise<GameBenchmarkReport> {
    const cacheKey = `game_benchmarks:${gameId}`

    return await redisService.remember(cacheKey, 900, async () => {
      const submissions = await BenchmarkSubmission.query()
        .where('game_id', gameId)
        .preload('cpu')
        .preload('gpu')
        .orderBy('created_at', 'desc')

      const result: GameBenchmarkReport = {
        gameId,
        totalSubmissions: submissions.length,
        resolutions: {},
      }

      // Group submissions by resolution and preset
      const groups: { [key: string]: BenchmarkSubmission[] } = {}

      for (const sub of submissions) {
        const key = `${sub.resolution}_${sub.graphicsPreset}`
        if (!groups[key]) groups[key] = []
        groups[key].push(sub)
      }

      for (const [groupKey, subs] of Object.entries(groups)) {
        const [resolution, preset] = groupKey.split('_')
        if (!result.resolutions[resolution]) {
          result.resolutions[resolution] = {}
        }

        const metrics = this.computeMetrics(subs)
        result.resolutions[resolution][preset] = metrics
      }

      return result
    })
  }

  /**
   * Cleans outliers via Interquartile Range (IQR) and calculates statistical distributions.
   */
  private static computeMetrics(submissions: BenchmarkSubmission[]): AggregatedPresetMetrics {
    if (submissions.length === 0) {
      return {
        sampleCount: 0,
        avgFps: 0,
        medianFps: 0,
        minFps1Percent: 0,
        minFps01Percent: 0,
        stdDeviation: 0,
        fpsRange: [0, 0],
      }
    }

    const rawFpsList = submissions.map((s) => Number(s.avgFps)).sort((a, b) => a - b)
    const filteredFps = this.filterOutliersIQR(rawFpsList)

    const sum = filteredFps.reduce((acc, v) => acc + v, 0)
    const avgFps = Math.round((sum / filteredFps.length) * 10) / 10

    const medianFps = this.percentile(filteredFps, 0.5)

    // Calculate 1% and 0.1% lows from submission raw records
    const onePercentLows = submissions.map((s) => Number(s.minFps1Percent)).sort((a, b) => a - b)
    const zeroPointOnePercentLows = submissions.map((s) => Number(s.minFps01Percent)).sort((a, b) => a - b)

    const minFps1Percent = this.percentile(onePercentLows, 0.5)
    const minFps01Percent = this.percentile(zeroPointOnePercentLows, 0.5)

    // Standard deviation
    const variance =
      filteredFps.reduce((acc, v) => acc + Math.pow(v - avgFps, 2), 0) / filteredFps.length
    const stdDeviation = Math.round(Math.sqrt(variance) * 10) / 10

    return {
      sampleCount: submissions.length,
      avgFps,
      medianFps,
      minFps1Percent,
      minFps01Percent,
      stdDeviation,
      fpsRange: [filteredFps[0], filteredFps[filteredFps.length - 1]],
    }
  }

  private static filterOutliersIQR(sortedList: number[]): number[] {
    if (sortedList.length < 4) return sortedList

    const q1 = this.percentile(sortedList, 0.25)
    const q3 = this.percentile(sortedList, 0.75)
    const iqr = q3 - q1

    const lowerBound = q1 - 1.5 * iqr
    const upperBound = q3 + 1.5 * iqr

    const filtered = sortedList.filter((v) => v >= lowerBound && v <= upperBound)
    return filtered.length > 0 ? filtered : sortedList
  }

  private static percentile(sortedList: number[], p: number): number {
    if (sortedList.length === 0) return 0
    const index = (sortedList.length - 1) * p
    const lower = Math.floor(index)
    const upper = Math.ceil(index)
    const weight = index - lower

    const result = sortedList[lower] * (1 - weight) + sortedList[upper] * weight
    return Math.round(result * 10) / 10
  }
}
