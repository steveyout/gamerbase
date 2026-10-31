import { BaseSeeder } from '@adonisjs/lucid/seeders'
import User from '#models/user'
import Notification from '#models/notification'
import GameCrack from '#models/game_crack'
import CrackSubmission from '#models/crack_submission'
import CrackSubmissionVote from '#models/crack_submission_vote'
import CommunityBoard from '#models/community_board'
import CommunityPost from '#models/community_post'
import CommunityComment from '#models/community_comment'
import { DateTime } from 'luxon'

export default class AdminSeeder extends BaseSeeder {
  async run() {
    // 1. Seed Super Admin
    const admin = await User.updateOrCreate(
      { email: 'admin@gamerbase.co' },
      {
        email: 'admin@gamerbase.co',
        fullName: 'Nexus Chief Architect',
        password: 'AdminPassword2026!',
        role: 'admin',
        karma: 25000,
        avatarUrl: '/assets/gamerbase-app-icon.jpg',
        hardwareProfile: {
          cpuModel: 'Ryzen 7 7800X3D',
          gpuModel: 'GeForce RTX 4090 24GB',
          ramGb: 64,
        },
      }
    )

    // Also keep legacy admin@gamerbase.gg login active
    await User.updateOrCreate(
      { email: 'admin@gamerbase.gg' },
      {
        email: 'admin@gamerbase.gg',
        fullName: 'Nexus Chief Architect',
        password: 'AdminPassword2026!',
        role: 'admin',
        karma: 25000,
        avatarUrl: '/assets/gamerbase-app-icon.jpg',
        hardwareProfile: {
          cpuModel: 'Ryzen 7 7800X3D',
          gpuModel: 'GeForce RTX 4090 24GB',
          ramGb: 64,
        },
      }
    )

    // 2. Seed Moderator
    const mod = await User.updateOrCreate(
      { email: 'mod@gamerbase.co' },
      {
        email: 'mod@gamerbase.co',
        fullName: 'Apex Moderator',
        password: 'ModPassword2026!',
        role: 'moderator',
        karma: 8500,
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
        hardwareProfile: {
          cpuModel: 'Core i7-14700K',
          gpuModel: 'GeForce RTX 4080 Super',
          ramGb: 32,
        },
      }
    )

    // 3. Seed Demo Gamer
    const demoGamer = await User.updateOrCreate(
      { email: 'gamer@gamerbase.co' },
      {
        email: 'gamer@gamerbase.co',
        fullName: 'Pixel Hunter',
        password: 'UserPassword2026!',
        role: 'user',
        karma: 1250,
        avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
        hardwareProfile: {
          cpuModel: 'Ryzen 5 7600X',
          gpuModel: 'GeForce RTX 4070 SUPER',
          ramGb: 32,
        },
      }
    )

    // 4. Seed Initial Game Cracks Database
    const cracks = [
      {
        gameTitle: 'Cyberpunk 2077: Phantom Liberty',
        slug: 'cyberpunk-2077-phantom-liberty',
        drmProtection: 'DRM-Free / GOG',
        sceneGroup: 'GOG',
        crackDate: DateTime.fromISO('2023-09-26'),
        daysUntilCrack: 'Day 0',
        status: 'drm_free' as const,
        performanceImpact: 'Zero overhead (Clean native binaries)',
        notes: 'Native DRM-free release via CD Projekt GOG platform. Maximum multi-core scaling.',
      },
      {
        gameTitle: 'Elden Ring: Shadow of the Erdtree',
        slug: 'elden-ring',
        drmProtection: 'Steamworks + EAC',
        sceneGroup: 'RUNE',
        crackDate: DateTime.fromISO('2024-06-21'),
        daysUntilCrack: 'Day 0',
        status: 'cracked' as const,
        performanceImpact: 'EAC offline bypass included',
        notes: 'Day 0 release crack. Offline EAC bypass included for smooth frametime pacing.',
      },
      {
        gameTitle: 'Black Myth: Wukong',
        slug: 'black-myth-wukong',
        drmProtection: 'Denuvo v18 + VMProtect',
        sceneGroup: null,
        crackDate: null,
        daysUntilCrack: 'Uncracked (Active)',
        status: 'uncracked' as const,
        performanceImpact: 'Heavy CPU virtualization instruction overhead',
        notes: 'Protected by latest Denuvo anti-tamper. No active scene group cracking Denuvo.',
      },
      {
        gameTitle: 'Resident Evil 4 Remake',
        slug: 'resident-evil-4-remake',
        drmProtection: 'Denuvo v17 (Removed by Capcom)',
        sceneGroup: 'EMPRESS',
        crackDate: DateTime.fromISO('2023-05-14'),
        daysUntilCrack: '51 Days',
        status: 'cracked' as const,
        performanceImpact: 'Denuvo removed in patch 1.12 (+8% 1% low FPS)',
        notes: 'Cracked by EMPRESS in 51 days. Capcom later removed Denuvo entirely in patch 1.12.',
      },
      {
        gameTitle: "Baldur's Gate 3",
        slug: 'baldurs-gate-3',
        drmProtection: 'DRM-Free / Steamworks',
        sceneGroup: 'RUNE',
        crackDate: DateTime.fromISO('2023-08-03'),
        daysUntilCrack: 'Day 0',
        status: 'drm_free' as const,
        performanceImpact: 'Zero overhead',
        notes: 'Launch release free of anti-tamper triggers. Exceptional CPU efficiency.',
      },
      {
        gameTitle: "Dragon's Dogma 2",
        slug: 'dragons-dogma-2',
        drmProtection: 'Denuvo v18 + VMProtect',
        sceneGroup: null,
        crackDate: null,
        daysUntilCrack: 'Uncracked (Active)',
        status: 'uncracked' as const,
        performanceImpact: 'Severe CPU stutters in NPC settlements',
        notes: 'Uncracked. Heavy CPU load attributed to NPC logic and continuous DRM verification cycles.',
      },
    ]

    for (const crack of cracks) {
      await GameCrack.updateOrCreate({ slug: crack.slug }, crack)
    }

    // 5. Seed Community Boards and Core Discussion Threads
    const optBoard = await CommunityBoard.updateOrCreate(
      { slug: 'optimizations' },
      {
        name: 'Optimization Deck',
        slug: 'optimizations',
        description: 'Performance tweaks, stutter fixes, and framerate stabilization guides.',
        rules: ['Document your hardware specs', 'Provide before/after 1% low metrics'],
        subscriberCount: 42100,
        bannerUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1200',
        iconUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=120',
      }
    )

    const telBoard = await CommunityBoard.updateOrCreate(
      { slug: 'telemetry' },
      {
        name: 'Telemetry Lab',
        slug: 'telemetry',
        description: 'Empirical benchmark runs, driver regressions, and frametime analysis.',
        rules: ['Attach frametime charts or CSV logs', 'Run multiple passes'],
        subscriberCount: 31200,
        bannerUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1200',
        iconUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=120',
      }
    )

    const engBoard = await CommunityBoard.updateOrCreate(
      { slug: 'engineering' },
      {
        name: 'Rig Engineering',
        slug: 'engineering',
        description: 'PSU power transients, ATX 3.1 guides, cable routing, and thermals.',
        rules: ['Safety first with high-voltage rails', 'Document PSU specs'],
        subscriberCount: 26400,
        bannerUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1200',
        iconUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=120',
      }
    )

    // directstorage-thread-fix
    const dsPost = await CommunityPost.updateOrCreate(
      { slug: 'directstorage-thread-fix' },
      {
        boardId: optBoard.id,
        userId: admin.id,
        title: 'DirectStorage Thread Fix: Eliminates 1% Low Dips and Stuttering in Heavy Open Worlds',
        slug: 'directstorage-thread-fix',
        content: `By locking worker threads to physical CPU cores and bypassing legacy secondary pagefile hooks, 1% low frame time stability improved by +34% across 1440p and 4K testing.

Testing methodology & findings:
1. Tested on Ryzen 7 7800X3D and Core i7-14700K paired with RTX 4080 across Cyberpunk 2077 and heavy open-world titles.
2. Windows default scheduler frequently bounced streaming decompression worker threads across efficiency and performance cores.
3. Forcing process thread affinity through DX12 DirectStorage config flags eliminated microstutters when fast-traveling into dense city centers.
4. Frame pacing variance dropped from 14.2ms dips down to a consistent flat 4.1ms baseline.`,
        category: 'stutter_fix',
        type: 'text',
        upvotesCount: 184,
        downvotesCount: 0,
        score: 184,
        helpfulReactionsCount: 94,
        isSolution: true,
        commentsCount: 2,
        hotRank: 24.2,
        isPinned: true,
        isLocked: false,
      }
    )

    const dsComment = await CommunityComment.updateOrCreate(
      { path: '00001' },
      {
        postId: dsPost.id,
        parentId: null,
        userId: demoGamer.id,
        content:
          'This completely cured the stuttering in Akila City for Starfield on my 7800X3D! 1% lows jumped from 41 FPS up to 78 FPS locked.',
        path: '00001',
        depth: 0,
        upvotesCount: 45,
        downvotesCount: 0,
        score: 45,
        isDeleted: false,
      }
    )

    await CommunityComment.updateOrCreate(
      { path: '00001.00001' },
      {
        postId: dsPost.id,
        parentId: dsComment.id,
        userId: admin.id,
        content:
          'Awesome verification! That confirms the decompression thread queue was saturating thread 0 previously.',
        path: '00001.00001',
        depth: 1,
        upvotesCount: 22,
        downvotesCount: 0,
        score: 22,
        isDeleted: false,
      }
    )

    // rtx-4070-ti-s-vs-rx-7900-xt
    await CommunityPost.updateOrCreate(
      { slug: 'rtx-4070-ti-s-vs-rx-7900-xt' },
      {
        boardId: telBoard.id,
        userId: mod.id,
        title: 'RTX 4070 Ti Super vs RX 7900 XT: Frame Pacing and Driver Regression Benchmark Analysis',
        slug: 'rtx-4070-ti-s-vs-rx-7900-xt',
        content: `Comprehensive 12-game telemetry run. The 7900 XT leads in raw rasterization by 6%, but NVIDIA driver 560.81 maintains significantly tighter 0.1% low frame time variance in Unreal Engine 5 titles.`,
        category: 'performance',
        type: 'text',
        upvotesCount: 242,
        downvotesCount: 0,
        score: 242,
        helpfulReactionsCount: 78,
        isSolution: false,
        commentsCount: 0,
        hotRank: 30.5,
        isPinned: false,
        isLocked: false,
      }
    )

    // atx-3-1-power-cable-guide
    await CommunityPost.updateOrCreate(
      { slug: 'atx-3-1-power-cable-guide' },
      {
        boardId: engBoard.id,
        userId: admin.id,
        title: 'ATX 3.1 & 12V-2x6 Power Cable Guide: Mitigating Millisecond Voltage Excursions',
        slug: 'atx-3-1-power-cable-guide',
        content: `Tested power supply rail fluctuations under RTX 4090 load spikes. Ensure the sense pins have full insertion depth to prevent 600W OCP shutdown triggers.`,
        category: 'modding',
        type: 'text',
        upvotesCount: 156,
        downvotesCount: 0,
        score: 156,
        helpfulReactionsCount: 61,
        isSolution: true,
        commentsCount: 0,
        hotRank: 20.1,
        isPinned: false,
        isLocked: false,
      }
    )

    // 6. Seed Community Crack Submissions with Peer Validation Votes
    const sub1 = await CrackSubmission.updateOrCreate(
      { slug: 'warhammer-40k-space-marine-2' },
      {
        userId: demoGamer.id,
        gameTitle: 'Warhammer 40,000: Space Marine 2',
        slug: 'warhammer-40k-space-marine-2',
        proposedStatus: 'cracked',
        drmProtection: 'Epic Online Services + Steam DRM (No Denuvo)',
        sceneGroup: 'RUNE',
        crackDate: DateTime.fromISO('2024-09-09'),
        proofUrl: 'https://en.wikipedia.org/wiki/Warhammer_40,000:_Space_Marine_2',
        notes: 'Confirmed DRM-Free / Steamworks emulated release. EAC bypassed for offline campaign.',
        upvotesCount: 2,
        downvotesCount: 0,
        score: 2,
        verificationStatus: 'pending',
        karmaAwarded: false,
      }
    )

    await CrackSubmissionVote.updateOrCreate(
      { submissionId: sub1.id, userId: demoGamer.id },
      {
        submissionId: sub1.id,
        userId: demoGamer.id,
        voteType: 'verify',
        reason: 'Verified NFO and tested campaign offline',
      }
    )

    await CrackSubmissionVote.updateOrCreate(
      { submissionId: sub1.id, userId: mod.id },
      {
        submissionId: sub1.id,
        userId: mod.id,
        voteType: 'verify',
        reason: 'Confirmed clean release hash',
      }
    )

    await CrackSubmission.updateOrCreate(
      { slug: 'ghost-of-tsushima-directors-cut' },
      {
        userId: mod.id,
        gameTitle: "Ghost of Tsushima: Director's Cut",
        slug: 'ghost-of-tsushima-directors-cut',
        proposedStatus: 'cracked',
        drmProtection: 'PlayStation PC SDK',
        sceneGroup: 'FLT',
        crackDate: DateTime.fromISO('2024-05-16'),
        proofUrl: 'https://steamdb.info/app/2215430/',
        notes: 'PSN sign-in bypassed for single player. Full offline campaign fully playable.',
        upvotesCount: 4,
        downvotesCount: 0,
        score: 4,
        verificationStatus: 'verified',
        karmaAwarded: true,
      }
    )

    // 7. Seed System Notifications
    const notifications = [
      {
        userId: null, // Broadcast to all users
        type: 'system' as const,
        title: 'Welcome to GamerBase Intelligence v2.0',
        message:
          'Next-gen hardware compatibility engine, verified framerate telemetry, and contributor Rig Rankings are now live.',
        link: '/community',
        isRead: false,
      },
      {
        userId: null, // Broadcast
        type: 'crack_alert' as const,
        title: 'DRM Alert: Capcom removes Denuvo from Resident Evil 4',
        message:
          'Official Steam patch 1.12 has stripped Denuvo anti-tamper, resulting in up to 8% improvements in 1% low frame pacing.',
        link: '/cracks',
        isRead: false,
      },
      {
        userId: demoGamer.id,
        type: 'rank_up' as const,
        title: 'Rig Rank Promotion: Silicon Master',
        message:
          'Congratulations! Your verified telemetry benchmark submissions have promoted your profile to Silicon Master (Tier 2).',
        link: '/dashboard',
        isRead: false,
      },
      {
        userId: demoGamer.id,
        type: 'benchmark_verified' as const,
        title: 'Benchmark Run Verified (+25 Reputation)',
        message:
          'Your RTX 4070 Super 1440p benchmark for Cyberpunk 2077 has been verified by community moderators.',
        link: '/benchmarks',
        isRead: true,
      },
    ]

    for (const notif of notifications) {
      await Notification.create(notif)
    }

    console.log(`[AdminSeeder] Seeded Admin, Mod, Gamer, Boards, Posts, and Crack Submissions`)
  }
}
