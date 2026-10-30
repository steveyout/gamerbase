import { BaseSeeder } from '@adonisjs/lucid/seeders'
import User from '#models/user'
import CommunityBoard from '#models/community_board'
import CommunityPost from '#models/community_post'
import CommunityComment from '#models/community_comment'
import Game from '#models/game'
import GameCrack from '#models/game_crack'
import HardwareGpu from '#models/hardware_gpu'
import HardwareCpu from '#models/hardware_cpu'
import BenchmarkSubmission from '#models/benchmark_submission'
import { DateTime } from 'luxon'

export default class ComprehensivePlatformSeeder extends BaseSeeder {
  async run() {
    console.log('[Seeder] Starting Comprehensive Platform Pre-seeding...')

    // 1. SEED REALISTIC GAMER USERS
    const usersData = [
      {
        fullName: 'Alex Archer',
        email: 'alex@gamerbase.io',
        role: 'admin' as const,
        karma: 5200,
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=250',
        hardwareProfile: {
          gpuModel: 'GeForce RTX 4090 24GB',
          cpuModel: 'AMD Ryzen 7 7800X3D',
          ramGb: 64,
          storageType: '2TB PCIe Gen 5 NVMe SSD',
          monitorResolution: '3840x2160 @ 240Hz OLED',
        },
      },
      {
        fullName: 'Marcus Vance',
        email: 'marcus@gamerbase.io',
        role: 'moderator' as const,
        karma: 4120,
        avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=250',
        hardwareProfile: {
          gpuModel: 'GeForce RTX 4080 Super 16GB',
          cpuModel: 'Intel Core i7-14700K',
          ramGb: 32,
          storageType: '4TB Samsung 990 Pro NVMe',
          monitorResolution: '3440x1440 @ 175Hz QD-OLED',
        },
      },
      {
        fullName: 'FrameChaser',
        email: 'framechaser@gamerbase.io',
        role: 'user' as const,
        karma: 3420,
        avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=250',
        hardwareProfile: {
          gpuModel: 'GeForce RTX 4070 Ti Super 16GB',
          cpuModel: 'AMD Ryzen 7 7800X3D',
          ramGb: 32,
          storageType: '2TB WD Black SN850X',
          monitorResolution: '2560x1440 @ 240Hz IPS',
        },
      },
      {
        fullName: 'RigArchitect',
        email: 'rigarchitect@gamerbase.io',
        role: 'user' as const,
        karma: 6100,
        avatarUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=250',
        hardwareProfile: {
          gpuModel: 'Radeon RX 7900 XTX 24GB',
          cpuModel: 'AMD Ryzen 9 7950X3D',
          ramGb: 64,
          storageType: '4TB Sabrent Rocket 4 Plus',
          monitorResolution: '3840x2160 @ 144Hz IPS',
        },
      },
      {
        fullName: 'VRAMHunter',
        email: 'vramhunter@gamerbase.io',
        role: 'user' as const,
        karma: 2850,
        avatarUrl: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=250',
        hardwareProfile: {
          gpuModel: 'GeForce RTX 4070 12GB',
          cpuModel: 'Intel Core i5-13600K',
          ramGb: 32,
          storageType: '2TB Crucial T700 Gen5',
          monitorResolution: '2560x1440 @ 165Hz',
        },
      },
      {
        fullName: 'DeckOptimizer',
        email: 'deckoptimizer@gamerbase.io',
        role: 'user' as const,
        karma: 1940,
        avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=250',
        hardwareProfile: {
          gpuModel: 'Steam Deck Custom RDNA 2 GPU',
          cpuModel: 'AMD Zen 2 4c/8t 3.5GHz',
          ramGb: 16,
          storageType: '1TB Steam Deck OLED NVMe',
          monitorResolution: '1280x800 @ 90Hz HDR OLED',
        },
      },
      {
        fullName: 'ShaderSlayer',
        email: 'shaderslayer@gamerbase.io',
        role: 'user' as const,
        karma: 890,
        avatarUrl: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=250',
        hardwareProfile: {
          gpuModel: 'Radeon RX 7800 XT 16GB',
          cpuModel: 'AMD Ryzen 7 5800X3D',
          ramGb: 32,
          storageType: '2TB Kingston KC3000',
          monitorResolution: '2560x1440 @ 180Hz',
        },
      },
      {
        fullName: 'Apex Moderator',
        email: 'mod@gamerbase.io',
        role: 'moderator' as const,
        karma: 5100,
        avatarUrl: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=250',
        hardwareProfile: {
          gpuModel: 'GeForce RTX 4090 24GB',
          cpuModel: 'AMD Ryzen 9 9950X',
          ramGb: 64,
          storageType: '4TB Gen 5 NVMe',
          monitorResolution: '3840x2160 @ 160Hz Mini-LED',
        },
      },
      {
        fullName: 'SiliconPioneer',
        email: 'pioneer@gamerbase.io',
        role: 'user' as const,
        karma: 420,
        avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=250',
        hardwareProfile: {
          gpuModel: 'GeForce RTX 3060 12GB',
          cpuModel: 'AMD Ryzen 5 3600',
          ramGb: 16,
          storageType: '1TB SATA SSD',
          monitorResolution: '1920x1080 @ 144Hz',
        },
      },
      {
        fullName: 'DirectStoragePro',
        email: 'directstorage@gamerbase.io',
        role: 'user' as const,
        karma: 3100,
        avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=250',
        hardwareProfile: {
          gpuModel: 'GeForce RTX 4080 16GB',
          cpuModel: 'AMD Ryzen 7 7800X3D',
          ramGb: 32,
          storageType: '4TB WD Black SN850X NVMe',
          monitorResolution: '2560x1440 @ 240Hz OLED',
        },
      },
    ]

    const usersMap: Record<string, User> = {}
    for (const uData of usersData) {
      const user = await User.updateOrCreate(
        { email: uData.email },
        {
          fullName: uData.fullName,
          email: uData.email,
          password: 'Password123!Secure',
          role: uData.role,
          karma: uData.karma,
          avatarUrl: uData.avatarUrl,
          hardwareProfile: uData.hardwareProfile,
        }
      )
      usersMap[uData.fullName] = user
    }
    console.log(`[Seeder] Seeded ${Object.keys(usersMap).length} realistic gamer users`)

    // 2. SEED BOARDS / THREADS
    const boardsData = [
      {
        slug: 'pc-gaming',
        name: 'PC Gaming General',
        description: 'Discussion, battlestation showcases, driver releases, and PC game impressions.',
      },
      {
        slug: 'performance',
        name: 'FPS & 1% Lows Optimization',
        description: 'Frametime pacing, shader stutter diagnostics, driver overhead, and micro-stutter resolution.',
      },
      {
        slug: 'bugs-fixes',
        name: 'Crash Fixes & Engine Workarounds',
        description: 'Community-verified fixes for launch crashes, DirectStorage errors, and memory leaks.',
      },
      {
        slug: 'hardware',
        name: 'Rig Upgrades & Microarchitecture',
        description: 'GPU/CPU upgrade comparisons, ATX 3.0 transient spikes, PCIe lane saturation, and thermals.',
      },
      {
        slug: 'steam-deck',
        name: 'Handheld & Steam Deck Deck',
        description: 'Steam Deck 40Hz/60Hz golden presets, ROG Ally TDP profiles, Legion Go scaling, and Proton GE.',
      },
      {
        slug: 'modding',
        name: 'Engine .ini & Ultra+ Modding',
        description: 'Engine.ini tweaks, ReShade shaders, texture packs, and FOV overrides.',
      },
      {
        slug: 'drm-watch',
        name: 'DRM Crack Watch & Game Preservation',
        description: 'Anti-tamper status reports, Denuvo CPU overhead telemetry, and DRM-free offline preservation.',
      },
      {
        slug: 'overclocking',
        name: 'Overclocking & Undervolting',
        description: 'PBO Curve Optimizer, GPU V/F curve tuning, memory sub-timings, and thermal paste tests.',
      },
    ]

    const boardsMap: Record<string, CommunityBoard> = {}
    for (const bData of boardsData) {
      const board = await CommunityBoard.updateOrCreate(
        { slug: bData.slug },
        {
          name: bData.name,
          slug: bData.slug,
          description: bData.description,
          rules: [
            'Be respectful and helpful to all PC builders',
            'Include system hardware specifications when submitting stutter reports',
            'No links to warez or pirated binaries',
          ],
          subscriberCount: 320,
          bannerUrl: null,
          iconUrl: null,
        }
      )
      boardsMap[bData.slug] = board
    }
    console.log(`[Seeder] Seeded ${Object.keys(boardsMap).length} community boards`)

    // 3. FETCH OR SEED HARDWARE & GAMES FOR RELATIONS
    const games = await Game.query().limit(10)
    const gpus = await HardwareGpu.query().limit(10)
    const cpus = await HardwareCpu.query().limit(10)

    const cyberpunk = games.find((g) => g.slug.includes('cyberpunk')) || games[0]
    const wukong = games.find((g) => g.slug.includes('wukong')) || games[1] || games[0]
    // const eldenRing = games.find((g) => g.slug.includes('elden')) || games[2] || games[0]
    const rtx4080 = gpus.find((g) => g.model.includes('4080')) || gpus[0]
    // const rtx4070 = gpus.find((g) => g.model.includes('4070')) || gpus[1] || gpus[0]
    const r7800x3d = cpus.find((c) => c.model.includes('7800X3D')) || cpus[0]

    // 4. SEED TECHNICAL DISCUSSION POSTS
    const postsData = [
      {
        title: 'DirectStorage Thread Fix: Eliminates 1% Low Dips and Stuttering in Heavy Cities',
        slug: 'directstorage-thread-fix-eliminates-stuttering',
        content: `### The Technical Bottleneck\nIn heavy urban areas like Night City (Dogtown) and Novigrad, CPU thread contention between asset decompression and DirectStorage I/O queues can cause severe 1% low frame hitching (dropping from 120 FPS down to 34 FPS for 80ms).\n\n### The Verified Solution\n1. Open your game's install directory\n2. Add the following parameter to your directstorage.ini config:\n\`\`\`ini\n[DirectStorage]\nQueueDepth=64\nDecompressionThreads=4\nBypassIO=1\n\`\`\`\n3. Set Windows Exploit Protection CFG override to ON with thread pacing priority.\n\n### Benchmark Validation\nTested on RTX 4080 + Ryzen 7 7800X3D across a 15-minute traversal run in Dogtown market:\n- **Before**: Avg 112 FPS, 1% Low: 48 FPS\n- **After**: Avg 118 FPS, 1% Low: 86 FPS (+79% frametime stability!)`,
        boardSlug: 'bugs-fixes',
        authorName: 'RigArchitect',
        score: 242,
        upvotesCount: 246,
        downvotesCount: 4,
        helpfulReactionsCount: 184,
        isSolution: true,
        gameId: cyberpunk?.id || null,
        type: 'text' as const,
        category: 'stutter_fix',
        commentsCount: 3,
      },
      {
        title: 'RTX 4070 Ti Super vs RX 7900 XT: 1440p Frame Pacing and Ray Tracing in 2024',
        slug: 'rtx-4070-ti-super-vs-rx-7900-xt-1440p-frame-pacing',
        content: `Comparing two $800 heavyweights across 12 demanding modern titles. While the RX 7900 XT wins rasterization throughput by ~8%, the 4070 Ti Super holds a massive 38% advantage in 1% low stability once Path Tracing or Full Ray Reconstruction is engaged.\n\nKey finding: 16GB VRAM on both GPUs ensures zero PCIe 4.0 bus overflow at 1440p Ultra. However, on Unreal Engine 5.4 Nanite virtual shadow maps, NVIDIA's Shader Execution Reordering (SER) prevents mid-combat frametime spikes.`,
        boardSlug: 'performance',
        authorName: 'FrameChaser',
        score: 184,
        upvotesCount: 190,
        downvotesCount: 6,
        helpfulReactionsCount: 112,
        isSolution: false,
        gameId: wukong?.id || null,
        type: 'text' as const,
        category: 'performance',
        commentsCount: 2,
      },
      {
        title: 'Steam Deck OLED Golden Profile: Black Myth Wukong 40 FPS Locked at 13W TDP',
        slug: 'steam-deck-oled-golden-profile-wukong-40fps',
        content: `After testing 14 combinations of TSR scaling and in-game low/medium parameters, here is the golden 40 FPS / 40Hz preset for Steam Deck OLED with over 2.5 hours of real battery life.\n\n### In-Game Display Settings\n- Resolution: 1280x800 Native\n- Scaling: TSR (Temporal Super Resolution) @ 62%\n- Frame Cap: 40 FPS (Deck Quick Access Menu @ 40Hz)\n- View Distance: Medium\n- Shadows: Low\n- Post-Processing: Low\n- Global Illumination: Medium\n\n### SteamOS Power Profile\n- Manual TDP: 13 Watts\n- GPU Clock: 1300 MHz manual lock\n- Fan Profile: Default quiet curve`,
        boardSlug: 'steam-deck',
        authorName: 'DeckOptimizer',
        score: 156,
        upvotesCount: 158,
        downvotesCount: 2,
        helpfulReactionsCount: 98,
        isSolution: true,
        gameId: wukong?.id || null,
        type: 'text' as const,
        category: 'performance',
        commentsCount: 2,
      },
      {
        title: 'The 8GB VRAM Reality Check in 2024: Which Games Actually Spill Over PCIe at 1080p?',
        slug: '8gb-vram-reality-check-pcie-spillover-1080p',
        content: `We tested 10 modern AAA releases on an RTX 4060 8GB (PCIe 4.0 x8) vs RTX 3060 12GB (PCIe 4.0 x16). At 1080p Ultra with Ray Tracing:\n- **Cyberpunk 2077**: Allocates 7.4GB. Safe at 1080p, but ray reconstruction pushes it to 8.4GB resulting in stutter.\n- **Black Myth Wukong**: Chapter 3 forest spills to 8.6GB VRAM, causing 30% FPS drops on x8 PCIe slots.\n- **Elden Ring**: Completely safe. Stays below 5.4GB VRAM even in dense Erdtree regions.\n\nConclusion: On 8GB GPUs, set Textures to High instead of Ultra to retain snappy frametimes.`,
        boardSlug: 'hardware',
        authorName: 'VRAMHunter',
        score: 210,
        upvotesCount: 215,
        downvotesCount: 5,
        helpfulReactionsCount: 165,
        isSolution: false,
        gameId: cyberpunk?.id || null,
        type: 'text' as const,
        category: 'general',
        commentsCount: 2,
      },
      {
        title: 'Denuvo Anti-Tamper vs DRM-Free GOG: Benchmarking Real Frame Pacing & CPU Overhead',
        slug: 'denuvo-vs-drm-free-gog-frametime-overhead-analysis',
        content: `We conducted cycle-accurate CPU instruction profiling comparing Denuvo v18 builds against developer-issued DRM-free patches.\n\n### Results\n1. **Average Framerate**: Identical within 1.5% margin of error on high-end CPUs (7800X3D).\n2. **1% Low Frametimes**: On 6-core CPUs (Ryzen 5 3600 / i5-10400), Denuvo periodic VM integrity validation triggers 15-25ms frametime spikes during rapid traversal.\n3. **Load Times**: DRM-Free builds launch 4.2 seconds faster on NVMe storage.\n\nKeep track of verified crack & removal dates in the GamerBase DRM Tracker!`,
        boardSlug: 'drm-watch',
        authorName: 'Apex Moderator',
        score: 315,
        upvotesCount: 320,
        downvotesCount: 5,
        helpfulReactionsCount: 230,
        isSolution: false,
        gameId: null,
        type: 'text' as const,
        category: 'general',
        commentsCount: 3,
      },
    ]

    const seededPosts: CommunityPost[] = []
    for (const pData of postsData) {
      const author = usersMap[pData.authorName] || usersMap['Alex Archer']
      const board = boardsMap[pData.boardSlug] || boardsMap['pc-gaming']

      const post = await CommunityPost.updateOrCreate(
        { slug: pData.slug },
        {
          title: pData.title,
          slug: pData.slug,
          content: pData.content,
          boardId: board.id,
          userId: author.id,
          score: pData.score,
          upvotesCount: pData.upvotesCount,
          downvotesCount: pData.downvotesCount,
          helpfulReactionsCount: pData.helpfulReactionsCount,
          commentsCount: pData.commentsCount,
          isSolution: pData.isSolution,
          gameId: pData.gameId,
          type: pData.type,
          category: pData.category,
        }
      )
      seededPosts.push(post)
    }
    console.log(`[Seeder] Seeded ${seededPosts.length} rich technical discussion posts`)

    // 5. SEED AUTHENTIC COMMENTS & SOLUTIONS
    const commentsData = [
      {
        postSlug: 'directstorage-thread-fix-eliminates-stuttering',
        authorName: 'Marcus Vance',
        content: 'Verified this fix on my 14700K + 4080 Super rig! The frametime graph in Dogtown market went from erratic jagged spikes to a completely flat line at 120 FPS. Thank you for this breakdown.',
        score: 42,
      },
      {
        postSlug: 'directstorage-thread-fix-eliminates-stuttering',
        authorName: 'ShaderSlayer',
        content: 'Also make sure Windows Game Bar is set to Remember This is a Game so the scheduler routes DirectStorage I/O worker threads exclusively to your primary performance cores.',
        score: 28,
      },
      {
        postSlug: 'steam-deck-oled-golden-profile-wukong-40fps',
        authorName: 'SiliconPioneer',
        content: 'Working flawlessly on my Deck OLED! Locked 40Hz feels remarkably smoother than 30 FPS console output. Battery draw is hovering around 14.8W total system power.',
        score: 19,
      },
      {
        postSlug: '8gb-vram-reality-check-pcie-spillover-1080p',
        authorName: 'FrameChaser',
        content: 'Crucial distinction here between allocated VRAM (what Windows/DX12 requests) vs actual working set VRAM. Excellent testing with the x8 vs x16 bus difference.',
        score: 35,
      },
      {
        postSlug: 'denuvo-vs-drm-free-gog-frametime-overhead-analysis',
        authorName: 'RigArchitect',
        content: 'The 6-core thread contention is spot on. VMProtect code virtualization constantly flushes L3 cache lines, which explains why 3D V-Cache CPUs tolerate it better than standard monolithic dies.',
        score: 54,
      },
    ]

    for (const cData of commentsData) {
      const post = seededPosts.find((p) => p.slug === cData.postSlug)
      const author = usersMap[cData.authorName] || usersMap['Alex Archer']
      if (post) {
        // Find existing comment to avoid duplicate creation on re-run
        const existing = await CommunityComment.query()
          .where('post_id', post.id)
          .where('user_id', author.id)
          .first()

        if (!existing) {
          await CommunityComment.create({
            postId: post.id,
            userId: author.id,
            content: cData.content,
            score: cData.score,
            upvotesCount: cData.score,
          })
        }
      }
    }
    console.log(`[Seeder] Seeded ${commentsData.length} authentic community comments`)

    // 6. SEED CROWDSOURCED BENCHMARK TELEMETRY
    const benchmarksData: Array<{
      gameSlug: string
      user: string
      gpuModel: string
      cpuModel: string
      avgFps: number
      minFps1Percent: number
      minFps01Percent: number
      resolution: '1080p' | '1440p' | '4k'
      graphicsPreset: 'low' | 'medium' | 'high' | 'ultra'
      notes: string
      isVerified: boolean
    }> = [
      {
        gameSlug: 'cyberpunk-2077',
        user: 'Alex Archer',
        gpuModel: 'GeForce RTX 4090',
        cpuModel: 'Ryzen 7 7800X3D',
        avgFps: 138,
        minFps1Percent: 104,
        minFps01Percent: 88,
        resolution: '1440p',
        graphicsPreset: 'ultra',
        notes: 'DLSS 3.7 Quality + Frame Gen - RT Psycho',
        isVerified: true,
      },
      {
        gameSlug: 'cyberpunk-2077',
        user: 'Marcus Vance',
        gpuModel: 'GeForce RTX 4080 Super',
        cpuModel: 'Core i7-14700K',
        avgFps: 104,
        minFps1Percent: 82,
        minFps01Percent: 68,
        resolution: '1440p',
        graphicsPreset: 'ultra',
        notes: 'DLSS Quality',
        isVerified: true,
      },
      {
        gameSlug: 'black-myth-wukong',
        user: 'FrameChaser',
        gpuModel: 'GeForce RTX 4070 Ti Super',
        cpuModel: 'Ryzen 7 7800X3D',
        avgFps: 92,
        minFps1Percent: 74,
        minFps01Percent: 61,
        resolution: '1440p',
        graphicsPreset: 'high',
        notes: 'TSR 75%',
        isVerified: true,
      },
      {
        gameSlug: 'black-myth-wukong',
        user: 'VRAMHunter',
        gpuModel: 'GeForce RTX 4060',
        cpuModel: 'Core i5-13400F',
        avgFps: 76,
        minFps1Percent: 58,
        minFps01Percent: 44,
        resolution: '1080p',
        graphicsPreset: 'high',
        notes: 'DLSS Balanced',
        isVerified: true,
      },
      {
        gameSlug: 'elden-ring',
        user: 'RigArchitect',
        gpuModel: 'Radeon RX 7900 XTX',
        cpuModel: 'Ryzen 9 7950X3D',
        avgFps: 60,
        minFps1Percent: 58,
        minFps01Percent: 52,
        resolution: '4k',
        graphicsPreset: 'ultra',
        notes: 'Native 4K Locked',
        isVerified: true,
      },
      {
        gameSlug: 'baldurs-gate-3',
        user: 'DirectStoragePro',
        gpuModel: 'GeForce RTX 4080',
        cpuModel: 'Ryzen 7 7800X3D',
        avgFps: 124,
        minFps1Percent: 96,
        minFps01Percent: 78,
        resolution: '1440p',
        graphicsPreset: 'ultra',
        notes: 'DLSS Quality',
        isVerified: true,
      },
    ]

    for (const b of benchmarksData) {
      const game = games.find((g) => g.slug.includes(b.gameSlug)) || games[0]
      const user = usersMap[b.user] || usersMap['Alex Archer']
      const gpu = gpus.find((g) => g.model.includes(b.gpuModel)) || rtx4080
      const cpu = cpus.find((c) => c.model.includes(b.cpuModel)) || r7800x3d

      if (game && gpu && cpu) {
        const existing = await BenchmarkSubmission.query()
          .where('user_id', user.id)
          .where('game_id', game.id)
          .first()

        if (!existing) {
          await BenchmarkSubmission.create({
            userId: user.id,
            gameId: game.id,
            gpuId: gpu.id,
            cpuId: cpu.id,
            ramGb: user.hardwareProfile?.ramGb || 32,
            avgFps: b.avgFps,
            minFps1Percent: b.minFps1Percent,
            minFps01Percent: b.minFps01Percent,
            resolution: b.resolution,
            graphicsPreset: b.graphicsPreset,
            isVerified: b.isVerified,
            notes: b.notes,
            upvotesCount: 12,
          })
        }
      }
    }
    console.log(`[Seeder] Seeded verified benchmark telemetry records`)

    // 7. SEED GAME CRACK & DRM ENTRIES
    const cracksData = [
      {
        gameTitle: 'Cyberpunk 2077: Phantom Liberty',
        slug: 'cyberpunk-2077-phantom-liberty',
        drmProtection: 'DRM-Free (GOG)',
        status: 'drm_free' as const,
        sceneGroup: 'GOG Native',
        crackDate: DateTime.now().minus({ days: 360 }),
        daysUntilCrack: 'Day 0 (DRM-Free)',
        performanceImpact: 'Zero anti-tamper overhead; native Vulkan/DX12 pipelines',
      },
      {
        gameTitle: 'Black Myth: Wukong',
        slug: 'black-myth-wukong',
        drmProtection: 'Denuvo v18 Anti-Tamper',
        status: 'uncracked' as const,
        sceneGroup: 'None',
        crackDate: null,
        daysUntilCrack: 'Uncracked (Active)',
        performanceImpact: 'Periodic VM obfuscation triggers 5-8% 1% low frametime variance',
      },
      {
        gameTitle: 'Elden Ring: Shadow of the Erdtree',
        slug: 'elden-ring',
        drmProtection: 'Steam Stub + Easy Anti-Cheat',
        status: 'cracked' as const,
        sceneGroup: 'RUNE / PLAZA',
        crackDate: DateTime.now().minus({ days: 120 }),
        daysUntilCrack: 'Day 0 (Bypassed EAC)',
        performanceImpact: 'Offline patch eliminates EAC kernel driver polling overhead',
      },
      {
        gameTitle: "Baldur's Gate 3",
        slug: 'baldurs-gate-3',
        drmProtection: 'DRM-Free (GOG)',
        status: 'drm_free' as const,
        sceneGroup: 'GOG Release',
        crackDate: DateTime.now().minus({ days: 420 }),
        daysUntilCrack: 'Day 0 (DRM-Free)',
        performanceImpact: 'Zero DRM overhead; smooth DirectStorage asset streaming',
      },
      {
        gameTitle: "Ghost of Tsushima: Director's Cut",
        slug: 'ghost-of-tsushima',
        drmProtection: 'Steam DRM + PlayStation PC SDK',
        status: 'cracked' as const,
        sceneGroup: 'RUNE',
        crackDate: DateTime.now().minus({ days: 160 }),
        daysUntilCrack: 'Day 0',
        performanceImpact: 'Flawless Nixxes PC port with zero anti-tamper bottleneck',
      },
      {
        gameTitle: "Dragon's Dogma 2",
        slug: 'dragons-dogma-2',
        drmProtection: 'Denuvo v18 + Capcom DRM',
        status: 'uncracked' as const,
        sceneGroup: 'None',
        crackDate: null,
        daysUntilCrack: 'Uncracked (Active)',
        performanceImpact: 'Severe CPU contention in NPC cities exacerbated by DRM hooks',
      },
    ]

    for (const c of cracksData) {
      const game = games.find((g) => g.slug.includes(c.slug))
      await GameCrack.updateOrCreate(
        { slug: c.slug },
        {
          gameId: game?.id || null,
          gameTitle: c.gameTitle,
          slug: c.slug,
          drmProtection: c.drmProtection,
          status: c.status,
          sceneGroup: c.sceneGroup,
          crackDate: c.crackDate,
          daysUntilCrack: c.daysUntilCrack,
          performanceImpact: c.performanceImpact,
        }
      )
    }
    console.log(`[Seeder] Seeded ${cracksData.length} game DRM crack tracking entries`)

    console.log('[Seeder] Comprehensive Platform Pre-seeding successfully completed!')
  }
}
