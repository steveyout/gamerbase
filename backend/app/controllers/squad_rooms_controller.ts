import type { HttpContext } from '@adonisjs/core/http'
import db from '@adonisjs/lucid/services/db'
import User from '#models/user'
import SquadRoom from '#models/squad_room'
import SquadRoomMember from '#models/squad_room_member'
import SquadRoomMessage from '#models/squad_room_message'
import PlaymateProfile from '#models/playmate_profile'
import { socketService } from '#services/socket_service'
import {
  createSquadRoomValidator,
  joinSquadRoomValidator,
  sendSquadMessageValidator,
  savePlaymateProfileValidator,
} from '#validators/squad_validator'

export default class SquadRoomsController {
  /**
   * Resolve authenticated user or fallback to default gamer account for guest mobile requests
   */
  private async resolveUserOrFallback(auth: HttpContext['auth']): Promise<User | null> {
    try {
      await auth.check()
      if (auth.user) return auth.user
    } catch {}
    return await User.query().orderBy('id', 'asc').first()
  }

  /**
   * List squad lobbies / rooms with multi-criteria filters
   * GET /api/v1/squads/rooms
   */
  async listRooms({ request, response }: HttpContext) {
    const page = request.input('page', 1)
    const limit = Math.min(request.input('limit', 24), 60)
    const game = request.input('game')
    const country = request.input('country')
    const language = request.input('language')
    const platform = request.input('platform')
    const playstyle = request.input('playstyle')
    const status = request.input('status', 'open') // 'open' | 'all' | 'in_game'
    const micRequired = request.input('mic_required')
    const search = request.input('search')

    const query = SquadRoom.query()
      .preload('creator', (u) => u.select(['id', 'fullName', 'avatarUrl', 'karma']))
      .preload('members', (m) => m.orderBy('created_at', 'asc'))
      .orderBy('created_at', 'desc')

    if (status && status !== 'all') {
      query.where('status', status)
    }

    if (game && game.trim() !== '' && game !== 'All Games') {
      query.whereILike('game_name', `%${game.trim()}%`)
    }

    if (country && country.trim() !== '' && country !== 'All Countries') {
      query.where('country', country.trim())
    }

    if (language && language.trim() !== '' && language !== 'All Languages') {
      query.where('language', language.trim())
    }

    if (platform && platform.trim() !== '' && platform !== 'All Platforms') {
      query.where('platform', platform.trim())
    }

    if (playstyle && playstyle.trim() !== '' && playstyle !== 'All Playstyles') {
      query.where('playstyle', playstyle.trim())
    }

    if (micRequired !== undefined && micRequired !== null && micRequired !== '') {
      const boolVal = micRequired === 'true' || micRequired === true || micRequired === 1 || micRequired === '1'
      query.where('mic_required', boolVal)
    }

    if (search && search.trim() !== '') {
      const term = `%${search.trim()}%`
      query.where((q) => {
        q.whereILike('title', term)
          .orWhereILike('game_name', term)
          .orWhereILike('description', term)
          .orWhereILike('creator_name', term)
          .orWhereILike('host_in_game_id', term)
      })
    }

    const rooms = await query.paginate(page, limit)

    return response.ok({
      rooms: rooms.all(),
      meta: rooms.getMeta(),
    })
  }

  /**
   * Get single squad room with members and enriched messages
   * GET /api/v1/squads/rooms/:id
   */
  async getRoom({ params, response }: HttpContext) {
    const room = await SquadRoom.query()
      .where('id', params.id)
      .preload('creator', (u) => u.select(['id', 'fullName', 'avatarUrl', 'karma']))
      .preload('members', (m) => m.orderBy('created_at', 'asc'))
      .preload('messages', (msg) => msg.orderBy('created_at', 'asc').limit(150))
      .first()

    if (!room) {
      return response.notFound({ error: 'Squad room not found or has expired' })
    }

    // Build members lookup map for enriched roles and gamer IDs
    const membersMap = new Map<number, { role: 'host' | 'member'; inGameId?: string | null; discordTag?: string | null }>()
    for (const m of room.members) {
      if (m.userId) {
        membersMap.set(m.userId, { role: m.role, inGameId: m.inGameId, discordTag: m.discordTag })
      }
    }

    const serializedRoom = room.serialize()
    serializedRoom.messages = room.messages.map((msg) => {
      const memberInfo = msg.userId ? membersMap.get(msg.userId) : null
      return {
        ...msg.serialize(),
        senderRole: msg.isSystem
          ? 'system'
          : memberInfo?.role || (msg.userId === room.creatorUserId ? 'host' : 'member'),
        inGameId: memberInfo?.inGameId || null,
        discordTag: memberInfo?.discordTag || null,
      }
    })

    return response.ok(serializedRoom)
  }

  /**
   * Create a new squad room lobby
   * POST /api/v1/squads/rooms
   */
  async createRoom({ auth, request, response }: HttpContext) {
    try {
      await auth.check()
    } catch {}
    const authUser = auth.user
    const fallbackUser = authUser || (await this.resolveUserOrFallback(auth))
    const payload = await request.validateUsing(createSquadRoomValidator)

    const hostDisplayName =
      authUser?.fullName ||
      request.input('hostUsername') ||
      payload.hostInGameId ||
      fallbackUser?.fullName ||
      'SquadLeader'

    const room = await SquadRoom.create({
      creatorUserId: fallbackUser?.id || 1,
      creatorName: hostDisplayName,
      creatorAvatarUrl: authUser?.avatarUrl || fallbackUser?.avatarUrl || null,
      gameName: payload.gameName,
      gameSlug: payload.gameSlug || null,
      gameId: payload.gameId || null,
      gameCoverUrl: payload.gameCoverUrl || null,
      title: payload.title,
      description: payload.description || null,
      country: payload.country || 'Global',
      countryCode: payload.countryCode || 'GL',
      language: payload.language || 'English',
      platform: payload.platform || 'Crossplay',
      maxPlayers: payload.maxPlayers || 4,
      currentPlayers: 1,
      micRequired: payload.micRequired !== undefined ? payload.micRequired : true,
      voiceChannel: payload.voiceChannel || 'In-Game',
      playstyle: payload.playstyle || 'Casual',
      rankTier: payload.rankTier || null,
      hostInGameId: payload.hostInGameId || hostDisplayName,
      hostDiscordTag: payload.hostDiscordTag || null,
      roomCode: payload.roomCode || null,
      status: 'open',
    })

    // Add creator as the initial host member
    const hostMember = await SquadRoomMember.create({
      roomId: room.id,
      userId: fallbackUser?.id || 1,
      role: 'host',
      displayName: hostDisplayName,
      avatarUrl: authUser?.avatarUrl || fallbackUser?.avatarUrl || null,
      inGameId: payload.hostInGameId || hostDisplayName,
      discordTag: payload.hostDiscordTag || null,
      micAvailable: true,
      status: 'ready',
    })

    // Post initial system message
    const welcomeMsg = await SquadRoomMessage.create({
      roomId: room.id,
      userId: fallbackUser?.id || 1,
      senderName: 'System',
      senderAvatarUrl: null,
      content: `Squad lobby created by ${hostDisplayName}. Waiting for players to join!`,
      isSystem: true,
    })

    await room.load('creator', (u) => u.select(['id', 'fullName', 'avatarUrl', 'karma']))
    await room.load('members')
    await room.load('messages')

    // Broadcast room creation to lobby listeners
    socketService.broadcastSquadRoomCreated(room)

    return response.created({
      room,
      hostMember,
      welcomeMsg,
    })
  }

  /**
   * Concurrency-safe Join Slot with strict capacity check
   * POST /api/v1/squads/rooms/:id/join
   * Supports both authenticated users and guests seamlessly
   */
  async joinSlot({ auth, params, request, response }: HttpContext) {
    try {
      await auth.check()
    } catch {}
    const user = auth.user || null
    const payload = await request.validateUsing(joinSquadRoomValidator)

    const trx = await db.transaction()

    try {
      const room = await SquadRoom.query({ client: trx })
        .where('id', params.id)
        .forUpdate()
        .preload('members')
        .first()

      if (!room) {
        await trx.rollback()
        return response.notFound({ error: 'Squad room not found or has expired' })
      }

      if (room.status === 'closed') {
        await trx.rollback()
        return response.badRequest({ error: 'This squad room has been closed by the host' })
      }

      if (room.status === 'in_game') {
        await trx.rollback()
        return response.badRequest({ error: 'This squad is already in a match' })
      }

      // Check if user or gamertag is already a member
      const existing = room.members.find((m) => {
        if (user && m.userId === user.id) return true
        if (payload.inGameId && m.inGameId && m.inGameId.toLowerCase() === payload.inGameId.toLowerCase()) return true
        return false
      })
      if (existing) {
        await trx.rollback()
        return response.ok({
          message: 'You are already in this squad room',
          member: existing,
          room,
        })
      }

      // Strict capacity check
      const currentActiveCount = room.members.length
      if (currentActiveCount >= room.maxPlayers || room.currentPlayers >= room.maxPlayers) {
        room.status = 'full'
        room.currentPlayers = Math.max(currentActiveCount, room.maxPlayers)
        await room.useTransaction(trx).save()
        await trx.commit()

        socketService.broadcastSquadSlotUpdate(room.id, {
          roomId: room.id,
          currentPlayers: room.currentPlayers,
          maxPlayers: room.maxPlayers,
          status: 'full',
          members: room.members,
        })

        return response.badRequest({
          error: `Squad is completely full (${room.maxPlayers}/${room.maxPlayers} slots filled). No more players can join.`,
        })
      }

      const displayName = user?.fullName || payload.guestName || payload.inGameId || 'Playmate'
      const inGameId = payload.inGameId || null
      const discordTag = payload.discordTag || null

      // Create new member
      const member = await SquadRoomMember.create(
        {
          roomId: room.id,
          userId: user?.id || null,
          role: 'member',
          displayName,
          avatarUrl: user?.avatarUrl || null,
          inGameId,
          discordTag,
          micAvailable: payload.micAvailable !== undefined ? payload.micAvailable : true,
          status: 'ready',
        },
        { client: trx }
      )

      room.currentPlayers = currentActiveCount + 1
      if (room.currentPlayers >= room.maxPlayers) {
        room.status = 'full'
      }
      await room.useTransaction(trx).save()

      const sysMsg = await SquadRoomMessage.create(
        {
          roomId: room.id,
          userId: user?.id || null,
          senderName: 'System',
          senderAvatarUrl: null,
          content: `${displayName} joined the squad! (${room.currentPlayers}/${room.maxPlayers})`,
          isSystem: true,
        },
        { client: trx }
      )

      await trx.commit()

      // Fetch updated members outside transaction to broadcast
      const updatedMembers = await SquadRoomMember.query()
        .where('roomId', room.id)
        .orderBy('created_at', 'asc')

      socketService.broadcastSquadSlotUpdate(room.id, {
        roomId: room.id,
        currentPlayers: room.currentPlayers,
        maxPlayers: room.maxPlayers,
        status: room.status,
        members: updatedMembers,
      })

      socketService.broadcastSquadMessage(room.id, {
        ...sysMsg.serialize(),
        senderRole: 'system',
      })

      return response.ok({
        message: 'Joined squad room successfully',
        member,
        room,
      })
    } catch (err: any) {
      await trx.rollback()
      return response.badRequest({ error: err?.message || 'Could not join squad room' })
    }
  }

  /**
   * Leave a squad slot
   * POST /api/v1/squads/rooms/:id/leave
   */
  async leaveSlot({ auth, params, request, response }: HttpContext) {
    try {
      await auth.check()
    } catch {}
    const user = auth.user || null
    const room = await SquadRoom.query()
      .where('id', params.id)
      .preload('members')
      .first()

    if (!room) {
      return response.notFound({ error: 'Squad room not found' })
    }

    const memberId = request.input('memberId')
    const inGameId = request.input('inGameId')
    const slotNumber = request.input('slotNumber')

    let memberIndex = room.members.findIndex((m) => {
      if (user && m.userId === user.id) return true
      if (memberId && m.id === Number(memberId)) return true
      if (inGameId && m.inGameId && m.inGameId.toLowerCase() === inGameId.toLowerCase()) return true
      return false
    })

    if (memberIndex === -1 && slotNumber && Number(slotNumber) > 0 && room.members[Number(slotNumber) - 1]) {
      memberIndex = Number(slotNumber) - 1
    }

    if (memberIndex === -1 && room.members.length > 1) {
      memberIndex = room.members.length - 1
    }

    if (memberIndex === -1) {
      return response.badRequest({ error: 'You are not a member of this squad' })
    }

    const member = room.members[memberIndex]
    const isHost = member.role === 'host' || (user && room.creatorUserId === user.id)

    await member.delete()

    const remainingMembers = await SquadRoomMember.query().where('roomId', room.id).orderBy('created_at', 'asc')

    if (remainingMembers.length === 0) {
      room.status = 'closed'
      room.currentPlayers = 0
      await room.save()
    } else {
      room.currentPlayers = remainingMembers.length
      if (room.status === 'full' && room.currentPlayers < room.maxPlayers) {
        room.status = 'open'
      }

      // If host left, elevate the next member to host
      if (isHost && remainingMembers.length > 0) {
        const newHost = remainingMembers[0]
        newHost.role = 'host'
        await newHost.save()
        room.creatorUserId = newHost.userId || room.creatorUserId
        room.creatorName = newHost.displayName
        room.creatorAvatarUrl = newHost.avatarUrl
      }
      await room.save()
    }

    const sysMsg = await SquadRoomMessage.create({
      roomId: room.id,
      userId: user?.id || null,
      senderName: 'System',
      senderAvatarUrl: null,
      content: `${member.displayName || 'A member'} left the squad. (${room.currentPlayers}/${room.maxPlayers})`,
      isSystem: true,
    })

    socketService.broadcastSquadSlotUpdate(room.id, {
      roomId: room.id,
      currentPlayers: room.currentPlayers,
      maxPlayers: room.maxPlayers,
      status: room.status,
      members: remainingMembers,
    })

    socketService.broadcastSquadMessage(room.id, {
      ...sysMsg.serialize(),
      senderRole: 'system',
    })

    return response.ok({
      message: 'Left squad room successfully',
      room,
    })
  }

  /**
   * Send realtime chat message in room with role and tag enrichment
   * POST /api/v1/squads/rooms/:id/messages
   */
  async sendMessage({ auth, params, request, response }: HttpContext) {
    try {
      await auth.check()
    } catch {}
    const user = auth.user || null
    const rawContent = request.input('content') || request.input('message') || ''
    const payload = await sendSquadMessageValidator.validate({
      content: String(rawContent),
      guestName: request.input('guestName') || request.input('displayName'),
      memberId: request.input('memberId'),
      inGameId: request.input('inGameId'),
      discordTag: request.input('discordTag'),
    })

    const room = await SquadRoom.query()
      .where('id', params.id)
      .preload('members')
      .first()

    if (!room) {
      return response.notFound({ error: 'Squad room not found' })
    }

    const member = user
      ? room.members.find((m) => m.userId === user.id)
      : (payload.memberId ? room.members.find((m) => m.id === Number(payload.memberId)) : null) ||
        (payload.inGameId ? room.members.find((m) => m.inGameId && m.inGameId.toLowerCase() === payload.inGameId?.toLowerCase()) : null)

    const isHost = user && (room.creatorUserId === user.id || member?.role === 'host')
    const senderRole: 'host' | 'member' = isHost ? 'host' : 'member'
    const senderName = user?.fullName || member?.displayName || payload.guestName || payload.inGameId || 'Playmate'
    const senderAvatarUrl = user?.avatarUrl || member?.avatarUrl || null
    const inGameId = member?.inGameId || (isHost ? room.hostInGameId : null) || payload.inGameId || null
    const discordTag = member?.discordTag || (isHost ? room.hostDiscordTag : null) || payload.discordTag || null

    const message = await SquadRoomMessage.create({
      roomId: room.id,
      userId: user?.id || null,
      senderName,
      senderAvatarUrl,
      content: payload.content,
      isSystem: false,
    })

    const messagePayload = {
      ...message.serialize(),
      senderRole,
      inGameId,
      discordTag,
    }

    socketService.broadcastSquadMessage(room.id, messagePayload)

    return response.created(messagePayload)
  }

  /**
   * Update room status or code by room host
   * PATCH /api/v1/squads/rooms/:id/status
   */
  async updateRoomStatus({ auth, params, request, response }: HttpContext) {
    try {
      await auth.check()
    } catch {}
    const user = auth.user
    const room = await SquadRoom.query().where('id', params.id).preload('members').first()
    if (!room) {
      return response.notFound({ error: 'Squad room not found' })
    }

    if (user) {
      const isHost =
        room.creatorUserId === user.id ||
        room.members.some((m) => m.userId === user.id && m.role === 'host')

      if (!isHost && user.role !== 'admin') {
        return response.forbidden({ error: 'Only the squad leader can update room settings' })
      }
    }

    const rawStatus = String(request.input('status') || '').toLowerCase()
    const newStatus = rawStatus === 'in_match' ? 'in_game' : rawStatus
    const roomCode = request.input('roomCode')

    if (newStatus && ['open', 'full', 'in_game', 'closed'].includes(newStatus)) {
      room.status = newStatus as 'open' | 'full' | 'in_game' | 'closed'
    }
    if (roomCode !== undefined) {
      room.roomCode = roomCode ? roomCode.trim() : null
    }

    await room.save()

    socketService.broadcastSquadSlotUpdate(room.id, {
      roomId: room.id,
      currentPlayers: room.currentPlayers,
      maxPlayers: room.maxPlayers,
      status: room.status,
      roomCode: room.roomCode,
      members: room.members,
    })

    return response.ok(room)
  }

  /**
   * Search / discover playmates directory
   * GET /api/v1/squads/playmates
   */
  async listPlaymates({ request, response }: HttpContext) {
    const page = request.input('page', 1)
    const limit = Math.min(request.input('limit', 24), 60)
    const country = request.input('country')
    const language = request.input('language')
    const game = request.input('game')
    const search = request.input('search')

    const query = PlaymateProfile.query()
      .where('is_looking_for_squad', true)
      .preload('user', (u) => u.select(['id', 'fullName', 'avatarUrl', 'karma']))
      .orderBy('updated_at', 'desc')

    if (country && country.trim() !== '' && country !== 'All Countries') {
      query.where('country', country.trim())
    }

    if (language && language.trim() !== '' && language !== 'All Languages') {
      query.where('language', language.trim())
    }

    if (search && search.trim() !== '') {
      const term = `%${search.trim()}%`
      query.where((q) => {
        q.whereILike('display_name', term)
          .orWhereILike('bio', term)
          .orWhereILike('pubg_id', term)
          .orWhereILike('steam_id', term)
          .orWhereILike('riot_id', term)
          .orWhereILike('discord_tag', term)
      })
    }

    if (game && game.trim() !== '' && game !== 'All Games') {
      query.whereRaw(`favorite_games::text ILIKE ?`, [`%${game.trim()}%`])
    }

    const profiles = await query.paginate(page, limit)

    return response.ok({
      profiles: profiles.all(),
      meta: profiles.getMeta(),
    })
  }

  /**
   * Get authenticated user's playmate profile
   * GET /api/v1/squads/profile
   */
  async getMyPlaymateProfile({ auth, response }: HttpContext) {
    const user = auth.user!
    const profile = await PlaymateProfile.query().where('userId', user.id).first()

    return response.ok({
      profile: profile || {
        userId: user.id,
        displayName: user.fullName || '',
        avatarUrl: user.avatarUrl || null,
        country: 'Global',
        countryCode: 'GL',
        language: 'English',
        bio: '',
        pubgId: '',
        steamId: '',
        riotId: '',
        discordTag: '',
        epicGamesId: '',
        xboxGamertag: '',
        psnId: '',
        favoriteGames: ['PUBG: BATTLEGROUNDS', 'Counter-Strike 2', 'Valorant'],
        playstyle: 'Casual',
        micPreferred: true,
        isLookingForSquad: true,
      },
    })
  }

  /**
   * Save or update authenticated user's playmate profile
   * POST /api/v1/squads/profile
   */
  async savePlaymateProfile({ auth, request, response }: HttpContext) {
    const user = auth.user!
    const payload = await request.validateUsing(savePlaymateProfileValidator)

    let profile = await PlaymateProfile.query().where('userId', user.id).first()

    if (!profile) {
      profile = new PlaymateProfile()
      profile.userId = user.id
    }

    profile.displayName = user.fullName || 'Player'
    profile.avatarUrl = user.avatarUrl || null
    if (payload.country !== undefined) profile.country = payload.country
    if (payload.countryCode !== undefined) profile.countryCode = payload.countryCode
    if (payload.language !== undefined) profile.language = payload.language
    if (payload.bio !== undefined) profile.bio = payload.bio
    if (payload.pubgId !== undefined) profile.pubgId = payload.pubgId
    if (payload.steamId !== undefined) profile.steamId = payload.steamId
    if (payload.riotId !== undefined) profile.riotId = payload.riotId
    if (payload.discordTag !== undefined) profile.discordTag = payload.discordTag
    if (payload.epicGamesId !== undefined) profile.epicGamesId = payload.epicGamesId
    if (payload.xboxGamertag !== undefined) profile.xboxGamertag = payload.xboxGamertag
    if (payload.psnId !== undefined) profile.psnId = payload.psnId
    if (payload.favoriteGames !== undefined) profile.favoriteGames = payload.favoriteGames
    if (payload.playstyle !== undefined) profile.playstyle = payload.playstyle
    if (payload.micPreferred !== undefined) profile.micPreferred = payload.micPreferred
    if (payload.isLookingForSquad !== undefined) profile.isLookingForSquad = payload.isLookingForSquad

    await profile.save()

    return response.ok({
      message: 'Gamer playmate profile saved successfully',
      profile,
    })
  }

  // =========================================================================
  // ADMIN CONTROL PANEL ACTIONS FOR SQUAD LOBBIES
  // =========================================================================

  /**
   * Admin: List all squad rooms with filters and member counts
   * GET /api/v1/admin/squads
   */
  async adminListRooms({ request, response }: HttpContext) {
    const page = request.input('page', 1)
    const limit = Math.min(request.input('limit', 20), 100)
    const search = request.input('search')
    const status = request.input('status', 'all')
    const game = request.input('game')
    const country = request.input('country')

    const query = SquadRoom.query()
      .preload('creator', (u) => u.select(['id', 'fullName', 'email', 'avatarUrl', 'karma']))
      .preload('members')
      .orderBy('created_at', 'desc')

    if (status && status !== 'all') {
      query.where('status', status)
    }

    if (game && game.trim() !== '' && game !== 'all') {
      query.whereILike('game_name', `%${game.trim()}%`)
    }

    if (country && country.trim() !== '' && country !== 'all') {
      query.where('country', country.trim())
    }

    if (search && search.trim() !== '') {
      const term = `%${search.trim()}%`
      query.where((q) => {
        q.whereILike('title', term)
          .orWhereILike('game_name', term)
          .orWhereILike('creator_name', term)
          .orWhereILike('host_in_game_id', term)
          .orWhereILike('room_code', term)
      })
    }

    const rooms = await query.paginate(page, limit)

    // Compute status aggregate breakdown
    const [openCount] = await SquadRoom.query().where('status', 'open').count('* as total')
    const [fullCount] = await SquadRoom.query().where('status', 'full').count('* as total')
    const [inGameCount] = await SquadRoom.query().where('status', 'in_game').count('* as total')
    const [closedCount] = await SquadRoom.query().where('status', 'closed').count('* as total')

    return response.ok({
      rooms: rooms.all(),
      meta: rooms.getMeta(),
      stats: {
        open: Number(openCount?.$extras?.total || 0),
        full: Number(fullCount?.$extras?.total || 0),
        inGame: Number(inGameCount?.$extras?.total || 0),
        closed: Number(closedCount?.$extras?.total || 0),
      },
    })
  }

  /**
   * Admin: Update squad room properties or status
   * PATCH /api/v1/admin/squads/:id
   */
  async adminUpdateRoom({ params, request, response }: HttpContext) {
    const room = await SquadRoom.query().where('id', params.id).preload('members').first()
    if (!room) {
      return response.notFound({ error: 'Squad room not found' })
    }

    const status = request.input('status')
    const title = request.input('title')
    const gameName = request.input('gameName')
    const maxPlayers = request.input('maxPlayers')
    const micRequired = request.input('micRequired')
    const roomCode = request.input('roomCode')
    const playstyle = request.input('playstyle')

    if (status && ['open', 'full', 'in_game', 'closed'].includes(status)) {
      room.status = status
    }
    if (title) room.title = title.trim()
    if (gameName) room.gameName = gameName.trim()
    if (maxPlayers) room.maxPlayers = Number(maxPlayers)
    if (micRequired !== undefined) room.micRequired = Boolean(micRequired)
    if (roomCode !== undefined) room.roomCode = roomCode ? roomCode.trim() : null
    if (playstyle) room.playstyle = playstyle

    await room.save()

    socketService.broadcastSquadSlotUpdate(room.id, {
      roomId: room.id,
      currentPlayers: room.currentPlayers,
      maxPlayers: room.maxPlayers,
      status: room.status,
      roomCode: room.roomCode,
      members: room.members,
    })

    return response.ok({
      message: 'Squad room updated by admin',
      room,
    })
  }

  /**
   * Admin: Delete squad room and purge members
   * DELETE /api/v1/admin/squads/:id
   */
  async adminDeleteRoom({ params, response }: HttpContext) {
    const room = await SquadRoom.find(params.id)
    if (!room) {
      return response.notFound({ error: 'Squad room not found' })
    }

    const roomId = room.id
    await room.delete()

    socketService.broadcastSquadSlotUpdate(roomId, {
      roomId,
      status: 'closed',
      currentPlayers: 0,
      members: [],
    })

    return response.ok({
      message: 'Squad room deleted successfully',
      roomId,
    })
  }

  /**
   * Admin: Bulk action on squad rooms
   * POST /api/v1/admin/squads/bulk-action
   */
  async adminBulkAction({ request, response }: HttpContext) {
    const { roomIds, action } = request.all()
    if (!Array.isArray(roomIds) || roomIds.length === 0) {
      return response.badRequest({ error: 'Please provide at least one room ID' })
    }

    if (action === 'delete') {
      await SquadRoom.query().whereIn('id', roomIds).delete()
      for (const id of roomIds) {
        socketService.broadcastSquadSlotUpdate(id, { roomId: id, status: 'closed', currentPlayers: 0, members: [] })
      }
      return response.ok({ message: `Successfully deleted ${roomIds.length} squad rooms` })
    }

    if (['open', 'closed', 'in_game'].includes(action)) {
      await SquadRoom.query().whereIn('id', roomIds).update({ status: action })
      for (const id of roomIds) {
        socketService.broadcastSquadSlotUpdate(id, { roomId: id, status: action })
      }
      return response.ok({ message: `Successfully updated status to '${action}' for ${roomIds.length} squad rooms` })
    }

    return response.badRequest({ error: `Unsupported bulk action '${action}'` })
  }
}
