import { BaseSeeder } from '@adonisjs/lucid/seeders'
import User from '#models/user'
import Notification from '#models/notification'
import GameCrack from '#models/game_crack'
import { DateTime } from 'luxon'

export default class AdminSeeder extends BaseSeeder {
  async run() {
    // 1. Seed Super Admin
    const admin = await User.updateOrCreate(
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
      { email: 'mod@gamerbase.gg' },
      {
        email: 'mod@gamerbase.gg',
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
      { email: 'gamer@gamerbase.gg' },
      {
        email: 'gamer@gamerbase.gg',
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
        status: 'drm_free' as const,
        sceneGroup: 'GOG Internal',
        crackDate: DateTime.fromISO('2023-09-26'),
        daysUntilCrack: 'Day 0',
        performanceImpact: 'Zero overhead (Clean native binaries, full ReBAR & DLSS 3.7 support)',
        notes: 'DRM-Free offline installers distributed on GOG with no virtualized VMProtect hooks.',
      },
      {
        gameTitle: 'Elden Ring: Shadow of the Erdtree',
        slug: 'elden-ring-shadow-of-the-erdtree',
        drmProtection: 'Steamworks + Easy Anti-Cheat',
        status: 'cracked' as const,
        sceneGroup: 'RUNE',
        crackDate: DateTime.fromISO('2024-06-21'),
        daysUntilCrack: 'Day 0',
        performanceImpact: 'EAC offline bypass included; reduces micro-stuttering during shader compilation',
        notes: 'Seamless co-op mod compatible with native offline executable.',
      },
      {
        gameTitle: 'Black Myth: Wukong',
        slug: 'black-myth-wukong',
        drmProtection: 'Denuvo v18 + VMProtect',
        status: 'uncracked' as const,
        sceneGroup: null,
        crackDate: null,
        daysUntilCrack: 'Uncracked (Active)',
        performanceImpact: 'Heavy CPU virtualization instruction overhead; frequent heartbeat token checks',
        notes: 'Requires active Denuvo activation token regenerations after driver updates.',
      },
      {
        gameTitle: 'Resident Evil 4 Remake',
        slug: 'resident-evil-4-remake',
        drmProtection: 'Denuvo v17 (Removed in Patch 1.12)',
        status: 'cracked' as const,
        sceneGroup: 'EMPRESS',
        crackDate: DateTime.fromISO('2023-05-14'),
        daysUntilCrack: '51 Days',
        performanceImpact: 'Capcom officially stripped Denuvo in patch 1.12 (+8% 1% low framerate gain)',
        notes: 'Clean binaries now available on official Steam branch.',
      },
      {
        gameTitle: "Baldur's Gate 3",
        slug: 'baldurs-gate-3',
        drmProtection: 'DRM-Free / Steamworks',
        status: 'drm_free' as const,
        sceneGroup: 'RUNE',
        crackDate: DateTime.fromISO('2023-08-03'),
        daysUntilCrack: 'Day 0',
        performanceImpact: 'Zero anti-tamper overhead across Vulkan and DX11 backends',
        notes: 'Fully moddable with native Script Extender support.',
      },
      {
        gameTitle: "Dragon's Dogma 2",
        slug: 'dragons-dogma-2',
        drmProtection: 'Denuvo v18 + Capcom Anti-Tamper',
        status: 'uncracked' as const,
        sceneGroup: null,
        crackDate: null,
        daysUntilCrack: 'Uncracked (Active)',
        performanceImpact: 'Severe CPU bottleneck in Vernworth city due to NPC AI virtualization loops',
        notes: 'Capcom issued thread priority optimization patches to alleviate high CPU usage.',
      },
    ]

    for (const crack of cracks) {
      await GameCrack.updateOrCreate({ slug: crack.slug }, crack)
    }

    // 5. Seed Broadcast and User Notifications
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
        link: '/dashboard/user',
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

    console.log(`[AdminSeeder] Seeded Admin (${admin.email}), Mod (${mod.email}), and Gamer (${demoGamer.email})`)
  }
}
