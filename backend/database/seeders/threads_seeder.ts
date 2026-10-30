import { BaseSeeder } from '@adonisjs/lucid/seeders'
import CommunityBoard from '#models/community_board'

export default class ThreadsSeeder extends BaseSeeder {
  async run() {
    const gamingThreads = [
      {
        name: 'PC Gaming & Hardware',
        slug: 'pc-gaming',
        description: 'General PC gaming discussion, hardware optimization, graphics settings, and platform intel.',
        rules: ['No piracy or commercial spam', 'Include hardware specs when asking for help', 'Be civil to fellow builders'],
        subscriberCount: 84200,
        bannerUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1200',
        iconUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=120',
      },
      {
        name: 'GPU & Hardware Benchmarks',
        slug: 'gpu-benchmarks',
        description: 'Real-world 1% low and average FPS runs, silicon scaling, and thermal benchmarks.',
        rules: ['Provide validated telemetry logs or overlay footage', 'State driver version and ambient temps', 'No synthetic vendor bias'],
        subscriberCount: 62400,
        bannerUrl: 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=1200',
        iconUrl: 'https://images.unsplash.com/photo-1591488320449-011701bb6704?w=120',
      },
      {
        name: 'Shader Stutter & Crash Fixes',
        slug: 'stutter-fixes',
        description: 'Crowdsourced DirectStorage fixes, shader pre-compilation workarounds, and driver regression solutions.',
        rules: ['Explain step-by-step reproduction steps', 'Test on clean driver installations where possible', 'Tag tested GPU architecture'],
        subscriberCount: 45800,
        bannerUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1200',
        iconUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=120',
      },
      {
        name: 'Engine INI & Ultra Modding',
        slug: 'engine-modding',
        description: 'Deep Unreal Engine / Frostbite / Creation Engine INI parameter tweaks, FOV fixes, and visual mods.',
        rules: ['Backup original game config files before modifying', 'Provide virus-free links for script injectors', 'Document visual vs FPS tradeoff'],
        subscriberCount: 38900,
        bannerUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1200',
        iconUrl: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=120',
      },
      {
        name: 'Steam Deck & Handheld Gaming',
        slug: 'steam-deck-handhelds',
        description: 'TDP tuning, battery optimization, custom CryoUtilities profiles, and Proton settings for PC handhelds.',
        rules: ['Specify device model (Deck OLED, ROG Ally X, Legion Go)', 'List TDP wattage and battery drain runtime'],
        subscriberCount: 51200,
        bannerUrl: 'https://images.unsplash.com/photo-1612287233207-69796e625a7d?w=1200',
        iconUrl: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=120',
      },
      {
        name: 'Competitive & Esports Performance',
        slug: 'esports-performance',
        description: 'System latency reduction, NVIDIA Reflex, AMD Anti-Lag 2, and 240Hz/360Hz/540Hz frametime consistency.',
        rules: ['Measure input latency accurately', 'Focus on competitive integrity', 'No cheating or malicious macro tutorials'],
        subscriberCount: 71300,
        bannerUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1200',
        iconUrl: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=120',
      },
      {
        name: 'Game Optimization Deck',
        slug: 'game-optimizations',
        description: 'Comprehensive title-by-title graphics preset guides: optimal visuals with maximum framerate efficiency.',
        rules: ['Categorize settings impact as Low, Medium, or Heavy', 'Include screenshot side-by-side comparisons when possible'],
        subscriberCount: 42100,
        bannerUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1200',
        iconUrl: 'https://images.unsplash.com/photo-1552824722-ddab1374e622?w=120',
      },
      {
        name: 'Emulation & Retro Rigs',
        slug: 'emulation-retro',
        description: 'RPCS3, PCSX2, Ryujinx, Dolphin shaders, resolution upscaling, and retro handheld optimizations.',
        rules: ['Do not distribute copyrighted BIOS or commercial ROMs', 'Focus on emulator performance and graphic pipelines'],
        subscriberCount: 29800,
        bannerUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1200',
        iconUrl: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=120',
      },
      {
        name: 'Linux & Proton Gaming',
        slug: 'linux-proton',
        description: 'Arch, Bazzite, CachyOS, GE-Proton, MangoHud telemetry, DXVK async tweaks, and Wayland gaming.',
        rules: ['Specify distro, kernel version, and Mesa / NVIDIA driver build', 'Document launch options and environment flags'],
        subscriberCount: 24700,
        bannerUrl: 'https://images.unsplash.com/photo-1629654297299-c8506221ca97?w=1200',
        iconUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=120',
      },
      {
        name: 'Game Drivers & Bug Regressions',
        slug: 'drivers-regressions',
        description: 'GeForce Game Ready, AMD Adrenalin, and Intel Arc driver release analyses, rollbacks, and hotfixes.',
        rules: ['State clean DDU driver install status', 'Report micro-stutter delta before and after driver update'],
        subscriberCount: 33500,
        bannerUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1200',
        iconUrl: 'https://images.unsplash.com/photo-1517430816045-df4b7de11d1d?w=120',
      },
      {
        name: 'Ultrawide & OLED Displays',
        slug: 'ultrawide-oled',
        description: '21:9 and 32:9 aspect ratio HUD hacks, FOV mods, OLED burn-in care, and HDR calibration guides.',
        rules: ['Include monitor model and resolution', 'Link to Flawless Widescreen or Hex edit offsets safely'],
        subscriberCount: 19400,
        bannerUrl: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=1200',
        iconUrl: 'https://images.unsplash.com/photo-1547082299-de196ea013d6?w=120',
      },
      {
        name: 'VR Gaming & Telemetry',
        slug: 'vr-telemetry',
        description: 'Quest Link, Virtual Desktop, Valve Index frame pacing, bitrate tuning, and VR supersampling optimizations.',
        rules: ['Specify headset model, link cable or WiFi 6e/7 router specs', 'Include frame drop stats and motion reprojection'],
        subscriberCount: 16800,
        bannerUrl: 'https://images.unsplash.com/photo-1593508512255-86ab42a8e620?w=1200',
        iconUrl: 'https://images.unsplash.com/photo-1622979135225-d2ba269bc1df?w=120',
      },
      {
        name: 'Indie Hidden Gems',
        slug: 'indie-gems',
        description: 'Low-spec laptop recommendations, standout indie gems, and unique gameplay mechanics.',
        rules: ['Highlight developer and platform availability', 'No paid self-promotion without disclosure'],
        subscriberCount: 31200,
        bannerUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1200',
        iconUrl: 'https://images.unsplash.com/photo-1579373903781-fd5c0c30c4cd?w=120',
      },
      {
        name: 'Game Deals & Freebies',
        slug: 'game-deals',
        description: 'Steam historical low discounts, GOG DRM-free releases, Epic Games weekly freebies, and bundle alerts.',
        rules: ['Link directly to official store fronts', 'No affiliate spam or unauthorized key resellers'],
        subscriberCount: 68900,
        bannerUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1200',
        iconUrl: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=120',
      },
      {
        name: 'DRM & Anti-Tamper Discussions',
        slug: 'drm-tracker',
        description: 'Denuvo performance impact, SecuROM, VMProtect telemetry, and crack validation status.',
        rules: ['Discuss technical impact and performance only', 'No direct piracy download links or malware distribution'],
        subscriberCount: 41500,
        bannerUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1200',
        iconUrl: 'https://images.unsplash.com/photo-1614064641938-3bbee52942c7?w=120',
      },
      {
        name: 'Audio & Peripherals Setup',
        slug: 'audio-peripherals',
        description: 'High polling rate mice (4K/8K), Hall Effect keyboards, DACs/Amps, and spatial audio gaming tweaks.',
        rules: ['State audio interface and polling configuration', 'Constructive critique of hardware latency'],
        subscriberCount: 22100,
        bannerUrl: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=1200',
        iconUrl: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=120',
      },
    ]

    for (const thread of gamingThreads) {
      await CommunityBoard.firstOrCreate(
        { slug: thread.slug },
        {
          name: thread.name,
          slug: thread.slug,
          description: thread.description,
          rules: thread.rules,
          subscriberCount: thread.subscriberCount,
          bannerUrl: thread.bannerUrl,
          iconUrl: thread.iconUrl,
        }
      )
    }

    console.log(`[ThreadsSeeder] Successfully seeded ${gamingThreads.length} gaming boards/threads.`)
  }
}
