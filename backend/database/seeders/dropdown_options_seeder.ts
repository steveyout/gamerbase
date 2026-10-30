import { BaseSeeder } from '@adonisjs/lucid/seeders'
import DropdownOption from '#models/dropdown_option'
import { RIG_RANKS } from '#services/rig_ranks_service'

export default class DropdownOptionsSeeder extends BaseSeeder {
  async run() {
    const optionsData: Array<{
      category: string
      label: string
      value: string
      description: string
      sortOrder: number
    }> = [
      // 1. Resolutions
      { category: 'resolution', label: '1080p (FHD)', value: '1080p', description: '1920x1080 Full HD baseline standard', sortOrder: 1 },
      { category: 'resolution', label: '1440p (QHD / 2K)', value: '1440p', description: '2560x1440 Quad HD gaming sweetspot', sortOrder: 2 },
      { category: 'resolution', label: '4K (UHD / 2160p)', value: '4k', description: '3840x2160 Ultra High Definition maximum fidelity', sortOrder: 3 },
      { category: 'resolution', label: '720p (HD)', value: '720p', description: '1280x720 High Definition legacy / handheld mode', sortOrder: 4 },
      { category: 'resolution', label: 'Ultrawide 1440p (UWQHD)', value: 'uw_1440p', description: '3440x1440 21:9 immersive ultrawide resolution', sortOrder: 5 },
      { category: 'resolution', label: 'Super Ultrawide 4K', value: 'uw_4k', description: '5120x1440 / 5120x2160 extreme dual-QHD workspace', sortOrder: 6 },

      // 2. Graphics Presets
      { category: 'graphics_preset', label: 'Low', value: 'low', description: 'Maximum framerate and competitive responsiveness', sortOrder: 1 },
      { category: 'graphics_preset', label: 'Medium', value: 'medium', description: 'Balanced visual fidelity and smooth frametimes', sortOrder: 2 },
      { category: 'graphics_preset', label: 'High', value: 'high', description: 'Optimized high settings with high texture streaming', sortOrder: 3 },
      { category: 'graphics_preset', label: 'Ultra', value: 'ultra', description: 'Maximum graphics fidelity and draw distances', sortOrder: 4 },
      { category: 'graphics_preset', label: 'Ray Tracing / Psycho', value: 'rt_ultra', description: 'Path tracing, full indirect lighting, and RT reflections', sortOrder: 5 },
      { category: 'graphics_preset', label: 'Custom', value: 'custom', description: 'Individually tailored in-game graphics parameters', sortOrder: 6 },

      // 3. GPU Vendors
      { category: 'gpu_vendor', label: 'NVIDIA', value: 'nvidia', description: 'GeForce RTX, GTX series with DLSS and NVENC', sortOrder: 1 },
      { category: 'gpu_vendor', label: 'AMD', value: 'amd', description: 'Radeon RX series with FSR and RDNA architecture', sortOrder: 2 },
      { category: 'gpu_vendor', label: 'Intel', value: 'intel', description: 'Intel Arc Alchemist & Battlemage discrete GPUs', sortOrder: 3 },

      // 4. CPU Vendors
      { category: 'cpu_vendor', label: 'Intel', value: 'intel', description: 'Core i9, i7, i5, i3 and Core Ultra hybrid processors', sortOrder: 1 },
      { category: 'cpu_vendor', label: 'AMD', value: 'amd', description: 'Ryzen 9, 7, 5, 3 with 3D V-Cache architecture', sortOrder: 2 },
      { category: 'cpu_vendor', label: 'Apple Silicon', value: 'apple', description: 'M1, M2, M3, M4 ARM architecture (macOS)', sortOrder: 3 },
      { category: 'cpu_vendor', label: 'Qualcomm', value: 'qualcomm', description: 'Snapdragon X Elite ARM architecture (Windows on ARM)', sortOrder: 4 },

      // 5. Game Platforms
      { category: 'game_platform', label: 'PC (Windows)', value: 'pc', description: 'Windows 10/11 DirectX 12 / Vulkan platform', sortOrder: 1 },
      { category: 'game_platform', label: 'Steam Deck / Linux', value: 'steam_deck', description: 'Proton translation layer and native SteamOS Linux', sortOrder: 2 },
      { category: 'game_platform', label: 'PlayStation 5', value: 'ps5', description: 'Sony PlayStation 5 and PS5 Pro console', sortOrder: 3 },
      { category: 'game_platform', label: 'Xbox Series X/S', value: 'xbox_series', description: 'Microsoft Xbox Series X and Series S consoles', sortOrder: 4 },
      { category: 'game_platform', label: 'Nintendo Switch', value: 'switch', description: 'Nintendo Switch handheld / dock console', sortOrder: 5 },

      // 6. Game Genres
      { category: 'game_genre', label: 'Action RPG', value: 'action_rpg', description: 'Role-playing mechanics with real-time combat systems', sortOrder: 1 },
      { category: 'game_genre', label: 'Open World', value: 'open_world', description: 'Expansive sandbox worlds with dynamic streaming', sortOrder: 2 },
      { category: 'game_genre', label: 'First-Person Shooter (FPS)', value: 'fps', description: 'Competitive and campaign first-person shooters', sortOrder: 3 },
      { category: 'game_genre', label: 'Racing & Simulation', value: 'racing', description: 'High-speed track and open road physics simulation', sortOrder: 4 },
      { category: 'game_genre', label: 'Survival Horror', value: 'horror', description: 'Resource management and tense atmospheric gameplay', sortOrder: 5 },
      { category: 'game_genre', label: 'RTS & Strategy', value: 'strategy', description: 'Real-time and turn-based grand tactical warfare', sortOrder: 6 },
      { category: 'game_genre', label: 'Battle Royale', value: 'battle_royale', description: 'Multiplayer last-player-standing arena combat', sortOrder: 7 },
      { category: 'game_genre', label: 'Souls-like', value: 'soulslike', description: 'High-difficulty dark fantasy combat with stamina mechanics', sortOrder: 8 },
      { category: 'game_genre', label: 'Cyberpunk & Sci-Fi', value: 'cyberpunk', description: 'Futuristic dystopian and advanced technology themes', sortOrder: 9 },

      // 7. DRM Protection Types
      { category: 'drm_protection', label: 'Denuvo Anti-Tamper', value: 'denuvo', description: 'Kernel-level dynamic obfuscation & licensing DRM', sortOrder: 1 },
      { category: 'drm_protection', label: 'VMProtect', value: 'vmprotect', description: 'Virtual machine code virtualization protection', sortOrder: 2 },
      { category: 'drm_protection', label: 'Steam Stub DRM', value: 'steam_stub', description: 'Standard Valve Steamworks wrapper protection', sortOrder: 3 },
      { category: 'drm_protection', label: 'Epic Online Services', value: 'epic_online', description: 'Epic Games Store entitlement authorization', sortOrder: 4 },
      { category: 'drm_protection', label: 'EA App / Origin', value: 'ea_app', description: 'Electronic Arts launcher encryption wrapper', sortOrder: 5 },
      { category: 'drm_protection', label: 'Ubisoft Connect', value: 'ubisoft_connect', description: 'Ubisoft launcher DRM validation handshake', sortOrder: 6 },
      { category: 'drm_protection', label: 'Battle.net', value: 'battlenet', description: 'Blizzard Battle.net online verification module', sortOrder: 7 },
      { category: 'drm_protection', label: 'Custom / Arxan', value: 'arxan', description: 'Proprietary enterprise code-hardening solution', sortOrder: 8 },
      { category: 'drm_protection', label: 'DRM-Free (GOG / Patch)', value: 'drm_free', description: 'No digital rights management checks required', sortOrder: 9 },

      // 8. Scene Groups
      { category: 'scene_group', label: 'EMPRESS', value: 'empress', description: 'Specialized Denuvo bypass reverse engineering scene', sortOrder: 1 },
      { category: 'scene_group', label: 'RUNE', value: 'rune', description: 'Active ISO release and Steam/Epic protection scene', sortOrder: 2 },
      { category: 'scene_group', label: 'CODEX', value: 'codex', description: 'Historical legendary scene group (2014-2022)', sortOrder: 3 },
      { category: 'scene_group', label: 'SKIDROW', value: 'skidrow', description: 'Veteran release group with custom DRM emulators', sortOrder: 4 },
      { category: 'scene_group', label: 'CPY (CONSPIR4CY)', value: 'cpy', description: 'Pioneered early Denuvo iteration releases', sortOrder: 5 },
      { category: 'scene_group', label: 'FLT (FAIRLIGHT)', value: 'flt', description: 'Legacy scene group active since Amiga era', sortOrder: 6 },
      { category: 'scene_group', label: 'TENOKE', value: 'tenoke', description: 'Consistent Steam/DirectX release scene group', sortOrder: 7 },
      { category: 'scene_group', label: 'Official Developer Patch', value: 'official_patch', description: 'Developer or publisher officially removed the DRM', sortOrder: 8 },

      // 9. Community Categories
      { category: 'post_category', label: 'Game Discussion', value: 'game_discussion', description: 'Dedicated discussions, lore, playthroughs, and reviews for specific games', sortOrder: 1 },
      { category: 'post_category', label: 'Performance & FPS', value: 'performance', description: 'Framerate tweaks, driver tests, and benchmark runs', sortOrder: 2 },
      { category: 'post_category', label: 'Bugs & Rig Fixes', value: 'bugs_fixes', description: 'Crash fixes, shader compile workarounds, and stability', sortOrder: 3 },
      { category: 'post_category', label: 'Overclocking & Thermals', value: 'overclocking', description: 'Undervolting, memory timings, and cooling telemetry', sortOrder: 4 },
      { category: 'post_category', label: 'Modding & Config Tweaks', value: 'modding', description: 'Engine ini parameters, ReShade, and texture mods', sortOrder: 5 },
      { category: 'post_category', label: 'General Gaming Intel', value: 'general', description: 'Patch analysis, release dates, and platform news', sortOrder: 6 },
      { category: 'post_category', label: 'Hardware Rig Showcase', value: 'hardware', description: 'Battle station photos, spec validation, and benchmarks', sortOrder: 7 },

      // 10. PSU Ratings
      { category: 'psu_rating', label: '80 PLUS Bronze', value: 'bronze', description: '85% efficiency at 50% load', sortOrder: 1 },
      { category: 'psu_rating', label: '80 PLUS Silver', value: 'silver', description: '88% efficiency at 50% load', sortOrder: 2 },
      { category: 'psu_rating', label: '80 PLUS Gold', value: 'gold', description: '90% efficiency at 50% load (Recommended standard)', sortOrder: 3 },
      { category: 'psu_rating', label: '80 PLUS Platinum', value: 'platinum', description: '92% efficiency at 50% load high-efficiency', sortOrder: 4 },
      { category: 'psu_rating', label: '80 PLUS Titanium', value: 'titanium', description: '94% efficiency at 50% load extreme enthusiast', sortOrder: 5 },

      // 11. Rig Ranks & Points
      ...RIG_RANKS.map((r, i) => ({
        category: 'rig_rank',
        label: `${r.tier} (${r.minPoints}${r.maxPoints ? ` - ${r.maxPoints}` : '+'} pts)`,
        value: r.key,
        description: r.description,
        sortOrder: i + 1,
      })),
    ]

    for (const opt of optionsData) {
      await DropdownOption.updateOrCreate(
        { category: opt.category, value: opt.value },
        {
          category: opt.category,
          label: opt.label,
          value: opt.value,
          description: opt.description,
          sortOrder: opt.sortOrder,
          isSeeded: true,
        }
      )
    }
  }
}
