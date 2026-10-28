import { BaseSeeder } from '@adonisjs/lucid/seeders'
import User from '#models/user'
import HardwareCpu from '#models/hardware_cpu'
import HardwareGpu from '#models/hardware_gpu'
import Game from '#models/game'
import GameRequirement from '#models/game_requirement'
import BenchmarkSubmission from '#models/benchmark_submission'
import CommunityBoard from '#models/community_board'
import CommunityPost from '#models/community_post'
import CommunityComment from '#models/community_comment'
import { DateTime } from 'luxon'

export default class MainSeeder extends BaseSeeder {
  async run() {
    // 1. Seed Users
    const admin = await User.firstOrCreate(
      { email: 'admin@gamerbase.io' },
      {
        fullName: 'Alex Archer',
        password: 'Password123!',
        role: 'admin',
        karma: 4200,
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      }
    )

    const user1 = await User.firstOrCreate(
      { email: 'benchmark_pro@gamerbase.io' },
      {
        fullName: 'Marcus Vance',
        password: 'Password123!',
        role: 'user',
        karma: 1540,
        avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
      }
    )

    // 2. Seed CPUs
    const cpusData = [
      {
        brand: 'AMD' as const,
        model: 'Ryzen 7 7800X3D',
        socket: 'AM5',
        cores: 8,
        threads: 16,
        baseClockGhz: 4.2,
        boostClockGhz: 5.0,
        tdpWatts: 120,
        syntheticTier: 98,
        singleThreadScore: 3950,
        multiThreadScore: 34500,
        releaseYear: 2023,
        affiliateUrl: 'https://amazon.com/dp/B0BTZB7F88?tag=gamerbase-20',
      },
      {
        brand: 'Intel' as const,
        model: 'Core i7-14700K',
        socket: 'LGA1700',
        cores: 20,
        threads: 28,
        baseClockGhz: 3.4,
        boostClockGhz: 5.6,
        tdpWatts: 253,
        syntheticTier: 95,
        singleThreadScore: 4320,
        multiThreadScore: 52100,
        releaseYear: 2023,
        affiliateUrl: 'https://amazon.com/dp/B0CGJ41TY9?tag=gamerbase-20',
      },
      {
        brand: 'AMD' as const,
        model: 'Ryzen 5 7600X',
        socket: 'AM5',
        cores: 6,
        threads: 12,
        baseClockGhz: 4.7,
        boostClockGhz: 5.3,
        tdpWatts: 105,
        syntheticTier: 78,
        singleThreadScore: 3820,
        multiThreadScore: 28900,
        releaseYear: 2022,
        affiliateUrl: 'https://amazon.com/dp/B0BBJDS62N?tag=gamerbase-20',
      },
      {
        brand: 'Intel' as const,
        model: 'Core i5-12400F',
        socket: 'LGA1700',
        cores: 6,
        threads: 12,
        baseClockGhz: 2.5,
        boostClockGhz: 4.4,
        tdpWatts: 65,
        syntheticTier: 60,
        singleThreadScore: 3450,
        multiThreadScore: 19800,
        releaseYear: 2022,
        affiliateUrl: 'https://amazon.com/dp/B09MDFH5HY?tag=gamerbase-20',
      },
      {
        brand: 'AMD' as const,
        model: 'Ryzen 5 3600',
        socket: 'AM4',
        cores: 6,
        threads: 12,
        baseClockGhz: 3.6,
        boostClockGhz: 4.2,
        tdpWatts: 65,
        syntheticTier: 45,
        singleThreadScore: 2580,
        multiThreadScore: 17800,
        releaseYear: 2019,
        affiliateUrl: 'https://amazon.com/dp/B07STGGQ18?tag=gamerbase-20',
      },
    ]

    const seededCpus = []
    for (const c of cpusData) {
      const cpu = await HardwareCpu.firstOrCreate({ model: c.model }, c)
      seededCpus.push(cpu)
    }

    // 3. Seed GPUs
    const gpusData = [
      {
        brand: 'NVIDIA' as const,
        model: 'GeForce RTX 4090',
        architecture: 'Ada Lovelace',
        vramMb: 24576,
        memoryType: 'GDDR6X',
        tdpWatts: 450,
        syntheticTier: 100,
        syntheticScore: 39200,
        directXLevel: '12 Ultimate',
        releaseYear: 2022,
        affiliateUrl: 'https://amazon.com/dp/B0BG95Y1T7?tag=gamerbase-20',
      },
      {
        brand: 'NVIDIA' as const,
        model: 'GeForce RTX 4070 SUPER',
        architecture: 'Ada Lovelace',
        vramMb: 12288,
        memoryType: 'GDDR6X',
        tdpWatts: 220,
        syntheticTier: 82,
        syntheticScore: 21800,
        directXLevel: '12 Ultimate',
        releaseYear: 2024,
        affiliateUrl: 'https://amazon.com/dp/B0CSBD8F72?tag=gamerbase-20',
      },
      {
        brand: 'AMD' as const,
        model: 'Radeon RX 7800 XT',
        architecture: 'RDNA 3',
        vramMb: 16384,
        memoryType: 'GDDR6',
        tdpWatts: 263,
        syntheticTier: 78,
        syntheticScore: 19400,
        directXLevel: '12 Ultimate',
        releaseYear: 2023,
        affiliateUrl: 'https://amazon.com/dp/B0CGM7VWB5?tag=gamerbase-20',
      },
      {
        brand: 'NVIDIA' as const,
        model: 'GeForce RTX 3060',
        architecture: 'Ampere',
        vramMb: 12288,
        memoryType: 'GDDR6',
        tdpWatts: 170,
        syntheticTier: 50,
        syntheticScore: 8900,
        directXLevel: '12 Ultimate',
        releaseYear: 2021,
        affiliateUrl: 'https://amazon.com/dp/B08WPRMVWB?tag=gamerbase-20',
      },
      {
        brand: 'NVIDIA' as const,
        model: 'GeForce GTX 1660 SUPER',
        architecture: 'Turing',
        vramMb: 6144,
        memoryType: 'GDDR6',
        tdpWatts: 125,
        syntheticTier: 38,
        syntheticScore: 6100,
        directXLevel: '12_1',
        releaseYear: 2019,
        affiliateUrl: 'https://amazon.com/dp/B07ZHDZ1K6?tag=gamerbase-20',
      },
    ]

    const seededGpus = []
    for (const g of gpusData) {
      const gpu = await HardwareGpu.firstOrCreate({ model: g.model }, g)
      seededGpus.push(gpu)
    }

    // 4. Seed Games & Requirements
    const gamesData = [
      {
        title: 'Cyberpunk 2077: Phantom Liberty',
        slug: 'cyberpunk-2077-phantom-liberty',
        description:
          'Cyberpunk 2077 is an open-world, action-adventure RPG set in the megalopolis of Night City, where you play as a cyberpunk mercenary wrapped up in a do-or-die fight for survival.',
        releaseDate: DateTime.fromISO('2023-09-26'),
        genre: 'Action RPG / Open World',
        developer: 'CD Projekt RED',
        publisher: 'CD Projekt',
        coverUrl: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co6qj3.jpg',
        bannerUrl: 'https://images.igdb.com/igdb/image/upload/t_1080p/ar4nm.jpg',
        metacriticScore: 8.9,
        userRating: 9.1,
        ratingCount: 14200,
        igdbId: 1877,
        requirements: [
          {
            tier: 'minimum' as const,
            cpuLabel: 'Core i7-6700 or Ryzen 5 1600',
            gpuLabel: 'GeForce GTX 1060 (6GB) or Radeon RX 580',
            cpuTier: 40,
            gpuTier: 35,
            minRamGb: 12,
            minVramGb: 6,
            storageGb: 70,
            os: 'Windows 10 64-bit',
            directX: 'DirectX 12',
            targetResolution: '1080p' as const,
            targetFps: 30,
          },
          {
            tier: 'recommended' as const,
            cpuLabel: 'Core i7-12700 or Ryzen 7 7800X3D',
            gpuLabel: 'GeForce RTX 2060 SUPER or Radeon RX 5700 XT',
            cpuTier: 65,
            gpuTier: 55,
            minRamGb: 16,
            minVramGb: 8,
            storageGb: 70,
            os: 'Windows 10/11 64-bit',
            directX: 'DirectX 12',
            targetResolution: '1080p' as const,
            targetFps: 60,
          },
          {
            tier: 'ultra' as const,
            cpuLabel: 'Core i9-13900K or Ryzen 7 7800X3D',
            gpuLabel: 'GeForce RTX 4080 / RTX 4090',
            cpuTier: 85,
            gpuTier: 85,
            minRamGb: 32,
            minVramGb: 16,
            storageGb: 70,
            os: 'Windows 11 64-bit',
            directX: 'DirectX 12 Ultimate',
            targetResolution: '4k' as const,
            targetFps: 60,
          },
        ],
      },
      {
        title: 'Black Myth: Wukong',
        slug: 'black-myth-wukong',
        description:
          'Black Myth: Wukong is an action RPG rooted in Chinese mythology based on Journey to the West, built with Unreal Engine 5 with full ray tracing and Nanite virtualization.',
        releaseDate: DateTime.fromISO('2024-08-20'),
        genre: 'Action RPG / Soulslike',
        developer: 'Game Science',
        publisher: 'Game Science',
        coverUrl: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co836x.jpg',
        bannerUrl: 'https://images.igdb.com/igdb/image/upload/t_1080p/ar5w9.jpg',
        metacriticScore: 8.2,
        userRating: 8.8,
        ratingCount: 8400,
        igdbId: 138090,
        requirements: [
          {
            tier: 'minimum' as const,
            cpuLabel: 'Core i5-8400 or Ryzen 5 1600',
            gpuLabel: 'GeForce GTX 1060 (6GB) or Radeon RX 580',
            cpuTier: 45,
            gpuTier: 38,
            minRamGb: 16,
            minVramGb: 6,
            storageGb: 130,
            os: 'Windows 10 64-bit',
            directX: 'DirectX 12',
            targetResolution: '1080p' as const,
            targetFps: 30,
          },
          {
            tier: 'recommended' as const,
            cpuLabel: 'Core i7-9700 or Ryzen 5 5500',
            gpuLabel: 'GeForce RTX 2060 or Radeon RX 5700 XT',
            cpuTier: 60,
            gpuTier: 52,
            minRamGb: 16,
            minVramGb: 8,
            storageGb: 130,
            os: 'Windows 10/11 64-bit',
            directX: 'DirectX 12',
            targetResolution: '1080p' as const,
            targetFps: 60,
          },
          {
            tier: 'ultra' as const,
            cpuLabel: 'Core i7-14700K or Ryzen 7 7800X3D',
            gpuLabel: 'GeForce RTX 4070 SUPER or RTX 4080',
            cpuTier: 80,
            gpuTier: 80,
            minRamGb: 32,
            minVramGb: 12,
            storageGb: 130,
            os: 'Windows 11 64-bit',
            directX: 'DirectX 12 Ultimate',
            targetResolution: '1440p' as const,
            targetFps: 60,
          },
        ],
      },
    ]

    for (const g of gamesData) {
      const { requirements, ...gameFields } = g
      const game = await Game.firstOrCreate({ slug: g.slug }, gameFields)

      for (const req of requirements) {
        await GameRequirement.firstOrCreate({ gameId: game.id, tier: req.tier }, { ...req, gameId: game.id })
      }

      // 5. Seed Benchmarks for Cyberpunk
      if (g.slug === 'cyberpunk-2077-phantom-liberty') {
        const benchSamples = [
          { res: '1080p' as const, preset: 'ultra' as const, avg: 148, l1: 112, l01: 94, cpuIdx: 0, gpuIdx: 0 },
          { res: '1440p' as const, preset: 'ultra' as const, avg: 118, l1: 92, l01: 78, cpuIdx: 0, gpuIdx: 0 },
          { res: '4k' as const, preset: 'ultra' as const, avg: 72, l1: 56, l01: 48, cpuIdx: 0, gpuIdx: 0 },
          { res: '1440p' as const, preset: 'high' as const, avg: 88, l1: 71, l01: 59, cpuIdx: 1, gpuIdx: 1 },
          { res: '1080p' as const, preset: 'high' as const, avg: 96, l1: 78, l01: 65, cpuIdx: 2, gpuIdx: 2 },
          { res: '1080p' as const, preset: 'medium' as const, avg: 62, l1: 49, l01: 38, cpuIdx: 3, gpuIdx: 3 },
        ]

        for (const b of benchSamples) {
          await BenchmarkSubmission.firstOrCreate(
            {
              gameId: game.id,
              cpuId: seededCpus[b.cpuIdx].id,
              gpuId: seededGpus[b.gpuIdx].id,
              resolution: b.res,
              graphicsPreset: b.preset,
            },
            {
              gameId: game.id,
              cpuId: seededCpus[b.cpuIdx].id,
              gpuId: seededGpus[b.gpuIdx].id,
              userId: user1.id,
              ramGb: 32,
              resolution: b.res,
              graphicsPreset: b.preset,
              avgFps: b.avg,
              minFps1Percent: b.l1,
              minFps01Percent: b.l01,
              isVerified: true,
              notes: 'Clean benchmark run on driver v560.81, ReBAR enabled.',
              upvotesCount: 42,
            }
          )
        }
      }
    }

    // 6. Seed Community Boards, Posts, and Hierarchical Comments
    const board = await CommunityBoard.firstOrCreate(
      { slug: 'pc-gaming' },
      {
        name: 'PC Gaming & Hardware',
        slug: 'pc-gaming',
        description: 'Discussions on PC gaming performance, hardware optimization, settings, and news.',
        rules: ['No piracy', 'Provide hardware specs when asking for help', 'Be civil to fellow builders'],
        subscriberCount: 84200,
        bannerUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1200',
        iconUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=120',
      }
    )

    const post = await CommunityPost.firstOrCreate(
      { slug: 'cyberpunk-patch-2-13-performance-deep-dive' },
      {
        boardId: board.id,
        userId: admin.id,
        title: 'Cyberpunk 2077 Patch 2.13: FSR 3 Frame Generation & Intel XeSS 1.3 Performance Tested',
        slug: 'cyberpunk-patch-2-13-performance-deep-dive',
        content: `Patch 2.13 introduces FSR 3.1 with decoupled Frame Generation, meaning you can now combine DLSS Super Resolution with FSR Frame Gen on RTX 20/30 series GPUs.

Key Findings from our initial testing:
1. Frame pacing with FSR 3.1 is significantly smoother compared to 3.0.
2. VRAM consumption increased by ~1.1 GB at 1440p when Frame Generation is activated.
3. RTX 3080 10GB owners: Keep Texture Quality on High rather than Ultra to prevent VRAM buffer overflow!

What are your frame times looking like on your rigs?`,
        type: 'text',
        upvotesCount: 156,
        downvotesCount: 4,
        score: 152,
        commentsCount: 2,
        hotRank: 18.4,
        isPinned: true,
        isLocked: false,
      }
    )

    // Seed Comment Tree with Materialized Path
    const rootComment = await CommunityComment.firstOrCreate(
      { path: '00001' },
      {
        postId: post.id,
        parentId: null,
        userId: user1.id,
        content:
          'Confirmed on my RTX 3070 at 1440p! Using DLSS Quality + FSR Frame Gen boosted my average FPS from 58 to 94 FPS with barely noticeable latency on a 165Hz monitor.',
        path: '00001',
        depth: 0,
        upvotesCount: 38,
        downvotesCount: 1,
        score: 37,
        isDeleted: false,
      }
    )

    await CommunityComment.firstOrCreate(
      { path: '00001.00002' },
      {
        postId: post.id,
        parentId: rootComment.id,
        userId: admin.id,
        content:
          'Great to hear Marcus! Did you notice any UI ghosting on the minimap or crosshair with the decoupled FSR frame gen pipeline?',
        path: '00001.00002',
        depth: 1,
        upvotesCount: 14,
        downvotesCount: 0,
        score: 14,
        isDeleted: false,
      }
    )
  }
}
