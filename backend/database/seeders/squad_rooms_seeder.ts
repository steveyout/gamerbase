import { BaseSeeder } from '@adonisjs/lucid/seeders'
import User from '#models/user'
import SquadRoom from '#models/squad_room'
import SquadRoomMember from '#models/squad_room_member'
import SquadRoomMessage from '#models/squad_room_message'
import PlaymateProfile from '#models/playmate_profile'

export default class SquadRoomsSeeder extends BaseSeeder {
  async run() {
    const existingRoomsCount = await SquadRoom.query().count('* as total')
    const total = Number(existingRoomsCount[0]?.$extras?.total || 0)
    if (total > 0) {
      return
    }

    const hostUser = await User.query().first()
    if (!hostUser) {
      return
    }

    // 1. PUBG Ranked Squad Room (Global/English)
    const pubgRoom = await SquadRoom.create({
      creatorUserId: hostUser.id,
      creatorName: hostUser.fullName || 'ApexPredator',
      creatorAvatarUrl: hostUser.avatarUrl || null,
      gameName: 'PUBG: BATTLEGROUNDS',
      gameSlug: 'pubg-battlegrounds',
      title: 'PUBG Ranked Push to Master - English High KD Comms',
      description: 'Pushing ranked queue this evening. Looking for players with mic and good callouts. Drop Erangel / Miramar.',
      country: 'Global',
      countryCode: 'GL',
      language: 'English',
      platform: 'PC',
      maxPlayers: 4,
      currentPlayers: 2,
      micRequired: true,
      voiceChannel: 'Discord',
      playstyle: 'Ranked / Competitive',
      rankTier: 'Diamond+',
      hostInGameId: 'PUBG_Ghost_77',
      hostDiscordTag: '@ghost_squad#001',
      roomCode: '774921',
      status: 'open',
    })

    await SquadRoomMember.create({
      roomId: pubgRoom.id,
      userId: hostUser.id,
      role: 'host',
      displayName: hostUser.fullName || 'ApexPredator',
      avatarUrl: hostUser.avatarUrl || null,
      inGameId: 'PUBG_Ghost_77',
      discordTag: '@ghost_squad#001',
      micAvailable: true,
      status: 'ready',
    })

    await SquadRoomMember.create({
      roomId: pubgRoom.id,
      userId: null,
      role: 'member',
      displayName: 'ViperSniper',
      avatarUrl: null,
      inGameId: 'Viper_99',
      discordTag: '@viper_snipe',
      micAvailable: true,
      status: 'ready',
    })

    await SquadRoomMessage.create({
      roomId: pubgRoom.id,
      userId: hostUser.id,
      senderName: hostUser.fullName || 'ApexPredator',
      content: 'Welcome! Need 2 more shooters for ranked squad push. Hop in voice when ready.',
      isSystem: false,
    })

    // 2. CS2 Competitive Room (Germany / German)
    const cs2Room = await SquadRoom.create({
      creatorUserId: hostUser.id,
      creatorName: 'Klaus_Aim',
      creatorAvatarUrl: null,
      gameName: 'Counter-Strike 2',
      gameSlug: 'counter-strike-2',
      title: 'CS2 Premier 15k+ Elo - Deutsch / Headset Pflicht',
      description: 'Suchen 2 Mitspieler für Premier Grind heute Abend. Entspannte Atmosphäre aber tryhard.',
      country: 'Germany',
      countryCode: 'DE',
      language: 'German',
      platform: 'PC',
      maxPlayers: 5,
      currentPlayers: 3,
      micRequired: true,
      voiceChannel: 'In-Game',
      playstyle: 'Ranked / Competitive',
      rankTier: 'Premier 15k+',
      hostInGameId: 'Steam: 88472910',
      hostDiscordTag: '@klaus_de',
      status: 'open',
    })

    await SquadRoomMember.create({
      roomId: cs2Room.id,
      userId: hostUser.id,
      role: 'host',
      displayName: 'Klaus_Aim',
      inGameId: 'Steam: 88472910',
      discordTag: '@klaus_de',
      micAvailable: true,
      status: 'ready',
    })

    await SquadRoomMember.create({
      roomId: cs2Room.id,
      userId: null,
      role: 'member',
      displayName: 'BerlinerGamer',
      inGameId: 'Steam: 12938491',
      micAvailable: true,
      status: 'ready',
    })

    await SquadRoomMember.create({
      roomId: cs2Room.id,
      userId: null,
      role: 'member',
      displayName: 'MunichShooter',
      inGameId: 'Steam: 77291023',
      micAvailable: true,
      status: 'ready',
    })

    await SquadRoomMessage.create({
      roomId: cs2Room.id,
      userId: hostUser.id,
      senderName: 'Klaus_Aim',
      content: 'Servus! 2 Plätze noch frei für Premier.',
      isSystem: false,
    })

    // 3. Valorant Room (United States / English)
    const valoRoom = await SquadRoom.create({
      creatorUserId: hostUser.id,
      creatorName: 'Valkyrie_Jett',
      creatorAvatarUrl: null,
      gameName: 'Valorant',
      gameSlug: 'valorant',
      title: 'Valorant Diamond/Ascendant Trio/5-Stack Push',
      description: 'Need initiator and smokes main. Positive mental attitude only!',
      country: 'United States',
      countryCode: 'US',
      language: 'English',
      platform: 'PC',
      maxPlayers: 5,
      currentPlayers: 2,
      micRequired: true,
      voiceChannel: 'Discord',
      playstyle: 'Ranked / Competitive',
      rankTier: 'Diamond 2+',
      hostInGameId: 'Jett#NA1',
      hostDiscordTag: '@valkyrie_gg',
      status: 'open',
    })

    await SquadRoomMember.create({
      roomId: valoRoom.id,
      userId: hostUser.id,
      role: 'host',
      displayName: 'Valkyrie_Jett',
      inGameId: 'Jett#NA1',
      discordTag: '@valkyrie_gg',
      micAvailable: true,
      status: 'ready',
    })

    await SquadRoomMember.create({
      roomId: valoRoom.id,
      userId: null,
      role: 'member',
      displayName: 'OmenSmoker',
      inGameId: 'Shadow#NA1',
      micAvailable: true,
      status: 'ready',
    })

    // 4. Sample Playmate profile for user
    await PlaymateProfile.updateOrCreate(
      { userId: hostUser.id },
      {
        userId: hostUser.id,
        displayName: hostUser.fullName || 'ProGamer',
        avatarUrl: hostUser.avatarUrl || null,
        country: 'Global',
        countryCode: 'GL',
        language: 'English',
        bio: 'Competitive battle royale & tactical FPS enthusiast. Active evenings UTC with good comms.',
        pubgId: 'PUBG_Ghost_77',
        steamId: 'Steam: 76561198000000',
        riotId: 'Ghost#NA1',
        discordTag: '@ghost_squad#001',
        favoriteGames: ['PUBG: BATTLEGROUNDS', 'Counter-Strike 2', 'Valorant', 'Apex Legends'],
        playstyle: 'Ranked / Competitive',
        micPreferred: true,
        isLookingForSquad: true,
      }
    )
  }
}
