import vine from '@vinejs/vine'

export const createSquadRoomValidator = vine.compile(
  vine.object({
    gameName: vine.string().trim().minLength(2).maxLength(150),
    gameSlug: vine.string().trim().maxLength(150).optional(),
    gameId: vine.number().optional(),
    gameCoverUrl: vine.string().trim().maxLength(500).optional(),
    title: vine.string().trim().minLength(3).maxLength(200),
    description: vine.string().trim().maxLength(2000).optional(),
    country: vine.string().trim().minLength(2).maxLength(100),
    countryCode: vine.string().trim().maxLength(10).optional(),
    language: vine.string().trim().minLength(2).maxLength(80),
    platform: vine.string().trim().maxLength(50).optional(),
    maxPlayers: vine.number().min(2).max(16).optional(),
    micRequired: vine.boolean().optional(),
    voiceChannel: vine.string().trim().maxLength(80).optional(),
    playstyle: vine.string().trim().maxLength(60).optional(),
    rankTier: vine.string().trim().maxLength(80).optional(),
    hostInGameId: vine.string().trim().minLength(2).maxLength(150),
    hostDiscordTag: vine.string().trim().maxLength(150).optional(),
    roomCode: vine.string().trim().maxLength(50).optional(),
  })
)

export const joinSquadRoomValidator = vine.compile(
  vine.object({
    inGameId: vine.string().trim().minLength(2).maxLength(150),
    discordTag: vine.string().trim().maxLength(150).optional(),
    micAvailable: vine.boolean().optional(),
    guestName: vine.string().trim().maxLength(100).optional(),
  })
)

export const sendSquadMessageValidator = vine.compile(
  vine.object({
    content: vine.string().trim().minLength(1).maxLength(1000),
    guestName: vine.string().trim().maxLength(100).optional(),
    memberId: vine.number().optional(),
    inGameId: vine.string().trim().maxLength(150).optional(),
    discordTag: vine.string().trim().maxLength(150).optional(),
  })
)

export const savePlaymateProfileValidator = vine.compile(
  vine.object({
    country: vine.string().trim().maxLength(100).optional(),
    countryCode: vine.string().trim().maxLength(10).optional(),
    language: vine.string().trim().maxLength(80).optional(),
    bio: vine.string().trim().maxLength(2000).optional(),
    pubgId: vine.string().trim().maxLength(150).optional(),
    steamId: vine.string().trim().maxLength(150).optional(),
    riotId: vine.string().trim().maxLength(150).optional(),
    discordTag: vine.string().trim().maxLength(150).optional(),
    epicGamesId: vine.string().trim().maxLength(150).optional(),
    xboxGamertag: vine.string().trim().maxLength(150).optional(),
    psnId: vine.string().trim().maxLength(150).optional(),
    favoriteGames: vine.array(vine.string().trim().maxLength(150)).optional(),
    playstyle: vine.string().trim().maxLength(60).optional(),
    micPreferred: vine.boolean().optional(),
    isLookingForSquad: vine.boolean().optional(),
  })
)
