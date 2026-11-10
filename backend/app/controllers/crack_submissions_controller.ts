import type { HttpContext } from '@adonisjs/core/http'
import { DateTime } from 'luxon'
import emitter from '@adonisjs/core/services/emitter'
import CrackUpdated from '#events/crack_updated'
import CrackSubmission from '#models/crack_submission'
import CrackSubmissionVote from '#models/crack_submission_vote'
import GameCrack from '#models/game_crack'
import Game from '#models/game'
import User from '#models/user'
import Notification from '#models/notification'
import { socketService } from '#services/socket_service'
import { eventLoggerService } from '#services/event_logger_service'
import {
  createCrackSubmissionValidator,
  voteCrackSubmissionValidator,
} from '#validators/crack_submission_validator'

export default class CrackSubmissionsController {
  /**
   * List crack submissions for community review & dashboard tracker
   * GET /api/v1/user/crack-submissions
   */
  async index({ auth, request, response }: HttpContext) {
    const status = request.input('status', 'all') // 'all', 'pending', 'verified', 'rejected', 'my'
    const page = request.input('page', 1)
    const limit = request.input('limit', 20)

    const query = CrackSubmission.query()
      .preload('user', (u) => u.select(['id', 'fullName', 'avatarUrl', 'karma', 'hardwareProfile']))
      .preload('votes')
      .orderBy('created_at', 'desc')

    if (status === 'pending') {
      query.where('verification_status', 'pending')
    } else if (status === 'verified') {
      query.where('verification_status', 'verified')
    } else if (status === 'rejected') {
      query.where('verification_status', 'rejected')
    } else if (status === 'my') {
      const user = auth.user
      if (user) {
        query.where('user_id', user.id)
      }
    }

    const submissions = await query.paginate(page, limit)

    // Append user's personal vote if authenticated
    const currentUserId = auth.user?.id
    const meta = submissions.getMeta()
    const dataWithUserVote = submissions.all().map((submission) => {
      const item = submission.serialize()
      let userVoted: 'verify' | 'flag_fake' | null = null
      if (currentUserId && item.votes) {
        const found = item.votes.find((v: any) => v.userId === currentUserId)
        if (found) userVoted = found.voteType
      }
      return {
        ...item,
        userVoted,
      }
    })

    return response.ok({
      meta,
      data: dataWithUserVote,
    })
  }

  /**
   * Admin list alias for GET /api/v1/admin/crack-submissions
   */
  async adminList(ctx: HttpContext) {
    return this.index(ctx)
  }

  /**
   * User submits a crack status update
   * POST /api/v1/user/crack-submissions
   */
  async store({ auth, request, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const payload = await request.validateUsing(createCrackSubmissionValidator)

    const baseSlug = payload.gameTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '')

    const game = await Game.query()
      .where('title', 'like', `%${payload.gameTitle}%`)
      .orWhere('slug', baseSlug)
      .first()

    let crackDate: DateTime | null = null
    if (payload.crackDate) {
      crackDate = DateTime.fromISO(payload.crackDate)
      if (!crackDate.isValid) crackDate = null
    }

    const submission = await CrackSubmission.create({
      userId: user.id,
      gameId: game ? game.id : null,
      gameTitle: payload.gameTitle,
      slug: baseSlug,
      proposedStatus: payload.proposedStatus,
      drmProtection: payload.drmProtection || 'Denuvo',
      sceneGroup: payload.sceneGroup || null,
      crackDate,
      proofUrl: payload.proofUrl || null,
      notes: payload.notes || null,
      upvotesCount: 1,
      downvotesCount: 0,
      score: 1,
      verificationStatus: 'pending',
      karmaAwarded: false,
    })

    // Submitters vote is automatically counted as initial verify vote
    await CrackSubmissionVote.create({
      submissionId: submission.id,
      userId: user.id,
      voteType: 'verify',
      reason: 'Author submission source verification',
    })

    await submission.load('user', (u) =>
      u.select(['id', 'fullName', 'avatarUrl', 'karma', 'hardwareProfile'])
    )

    const serializedSubmission = submission.serialize()

    // Broadcast new submission to all active users via WebSocket
    socketService.broadcastNewCrackSubmission({
      ...serializedSubmission,
      userVoted: 'verify',
    })

    // Dispatch personal notification to author
    socketService.dispatchNotification(user.id, {
      type: 'crack_alert',
      title: 'Crack Status Report In Peer Review',
      message: `Your report for ${submission.gameTitle} (${submission.proposedStatus.toUpperCase()}) is active in peer validation. Earn +50 Rep once verified!`,
      link: '/dashboard',
    })

    await eventLoggerService.log({
      event: 'CRACK_SUBMISSION_CREATED',
      category: 'cracks',
      severity: 'info',
      actorId: user.id,
      actor: user.email,
      targetType: 'crack_submission',
      targetId: submission.id,
      ip: request.ip(),
      details: `Submitted crack report for "${submission.gameTitle}" (${submission.proposedStatus.toUpperCase()})`,
    })

    return response.status(201).json({
      message: 'Crack status update submitted for community peer verification!',
      submission: {
        ...serializedSubmission,
        userVoted: 'verify',
      },
    })
  }

  /**
   * Community peer vote: Confirm Genuine vs Flag Fake / Troll
   * POST /api/v1/user/crack-submissions/:id/vote
   */
  async vote({ auth, params, request, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const submission = await CrackSubmission.findOrFail(params.id)
    const { voteType, reason } = await request.validateUsing(voteCrackSubmissionValidator)

    if (submission.userId === user.id) {
      return response.status(400).json({ error: 'Cannot vote on your own crack status submission' })
    }

    if (submission.verificationStatus !== 'pending') {
      return response.status(400).json({
        error: `Submission is already finalized as ${submission.verificationStatus.toUpperCase()}`,
      })
    }

    const existingVote = await CrackSubmissionVote.query()
      .where('submission_id', submission.id)
      .where('user_id', user.id)
      .first()

    if (existingVote) {
      if (existingVote.voteType === voteType) {
        return response.status(400).json({ error: `You have already voted '${voteType}' on this report` })
      }

      // Switch vote
      if (existingVote.voteType === 'verify' && voteType === 'flag_fake') {
        submission.upvotesCount = Math.max(0, submission.upvotesCount - 1)
        submission.downvotesCount += 1
      } else if (existingVote.voteType === 'flag_fake' && voteType === 'verify') {
        submission.downvotesCount = Math.max(0, submission.downvotesCount - 1)
        submission.upvotesCount += 1
      }
      existingVote.voteType = voteType
      existingVote.reason = reason || null
      await existingVote.save()
    } else {
      // Create new vote
      await CrackSubmissionVote.create({
        submissionId: submission.id,
        userId: user.id,
        voteType,
        reason: reason || null,
      })

      if (voteType === 'verify') {
        submission.upvotesCount += 1
      } else {
        submission.downvotesCount += 1
      }
    }

    submission.score = submission.upvotesCount - submission.downvotesCount

    let consensusAwardGranted = false
    let consensusPenaltyApplied = false
    let officialCrackRecord: any = null

    // Consensus rule: Net score >= 3 -> Verified & Award Submitter (+50 Rep) + Verifiers (+5 Rep)
    if (submission.score >= 3 && !submission.karmaAwarded) {
      submission.verificationStatus = 'verified'
      submission.karmaAwarded = true
      consensusAwardGranted = true

      // 1. Award +50 Rep to submitter
      const submitter = await User.find(submission.userId)
      if (submitter) {
        submitter.karma = (submitter.karma || 0) + 50
        await submitter.save()

        await Notification.create({
          userId: submitter.id,
          type: 'rank_up',
          title: 'Crack Report Verified (+50 Rep Awarded)',
          message: `Your crack status update for ${submission.gameTitle} (${submission.proposedStatus.toUpperCase()}) was validated by community peer consensus!`,
          link: '/dashboard',
          isRead: false,
        })

        socketService.dispatchNotification(submitter.id, {
          type: 'rank_up',
          title: 'Crack Report Verified (+50 Rep Awarded)',
          message: `Your report for ${submission.gameTitle} was certified by community consensus!`,
          link: '/dashboard',
        })
      }

      // 2. Award +5 Rep to peer verifiers for active moderation
      const verifiers = await CrackSubmissionVote.query()
        .where('submission_id', submission.id)
        .where('vote_type', 'verify')
        .whereNot('user_id', submission.userId)

      for (const v of verifiers) {
        const vUser = await User.find(v.userId)
        if (vUser) {
          vUser.karma = (vUser.karma || 0) + 5
          await vUser.save()
        }
      }

      // 3. Upsert Official GameCrack Record in Database
      officialCrackRecord = await GameCrack.updateOrCreate(
        { slug: submission.slug },
        {
          gameId: submission.gameId,
          gameTitle: submission.gameTitle,
          slug: submission.slug,
          drmProtection: submission.drmProtection,
          status: submission.proposedStatus,
          sceneGroup: submission.sceneGroup || 'Community Verified',
          crackDate: submission.crackDate || DateTime.now(),
          daysUntilCrack:
            submission.proposedStatus === 'cracked'
              ? 'Confirmed Genuine'
              : submission.proposedStatus === 'drm_free'
              ? 'DRM-Free'
              : 'Uncracked (Active)',
          performanceImpact:
            submission.proposedStatus === 'cracked'
              ? 'Tested scene bypass operational'
              : 'Denuvo active overhead',
          notes: submission.notes || 'Verified by GamerBase crowdsourced peer consensus.',
        }
      )

      // Dispatch CrackUpdated event to queue email dispatch
      await emitter.emit('crack:updated', new CrackUpdated(officialCrackRecord))

      // 4. Platform-wide Crack Alert Notification
      await Notification.create({
        userId: null,
        type: 'crack_alert',
        title: `Crack Confirmed: ${submission.gameTitle} (${submission.proposedStatus.toUpperCase()})`,
        message: `${submission.gameTitle} is verified ${submission.proposedStatus.replace('_', ' ').toUpperCase()} by community peer consensus! Releaser: ${submission.sceneGroup || 'Scene / Patch'}.`,
        link: '/cracks',
        isRead: false,
      })

      socketService.dispatchNotification(null, {
        type: 'crack_alert',
        title: `Crack Confirmed: ${submission.gameTitle} (${submission.proposedStatus.toUpperCase()})`,
        message: `${submission.gameTitle} crack status verified by community consensus!`,
        link: '/cracks',
      })

      socketService.broadcastCrackStatusUpdated(officialCrackRecord)
    }

    // Consensus rule: Net score <= -3 -> Rejected for false / fake report & Penalize Submitter (-20 Rep)
    if (submission.score <= -3) {
      submission.verificationStatus = 'rejected'
      consensusPenaltyApplied = true

      const submitter = await User.find(submission.userId)
      if (submitter) {
        submitter.karma = Math.max(0, (submitter.karma || 0) - 20)
        await submitter.save()

        await Notification.create({
          userId: submitter.id,
          type: 'system',
          title: 'Crack Report Flagged as False (-20 Rep Penalty)',
          message: `Your report for ${submission.gameTitle} was flagged as fake/unverified by community consensus. Maintain genuine sources to protect your Contributor Rank.`,
          link: '/dashboard',
          isRead: false,
        })

        socketService.dispatchNotification(submitter.id, {
          type: 'system',
          title: 'Crack Report Flagged as False (-20 Rep Penalty)',
          message: `Your report for ${submission.gameTitle} was rejected by community consensus.`,
          link: '/dashboard',
        })
      }
    }

    await submission.save()

    // Broadcast live vote & status update via WebSocket
    socketService.broadcastCrackSubmissionVote(submission.id, {
      upvotesCount: submission.upvotesCount,
      downvotesCount: submission.downvotesCount,
      score: submission.score,
      verificationStatus: submission.verificationStatus,
      karmaAwarded: submission.karmaAwarded,
      crack: officialCrackRecord,
    })

    return response.ok({
      message:
        voteType === 'verify'
          ? 'Validation vote recorded! (+1 Genuine Confirmation)'
          : 'Flag recorded! (+1 False / Troll Report Flag)',
      submission: {
        ...submission.serialize(),
        userVoted: voteType,
      },
      consensusAwardGranted,
      consensusPenaltyApplied,
    })
  }

  /**
   * Admin / Moderator direct validation
   * PATCH /api/v1/admin/crack-submissions/:id/moderate
   */
  async moderate({ auth, params, request, response }: HttpContext) {
    const admin = auth.getUserOrFail()
    if (!['admin', 'moderator'].includes(admin.role)) {
      return response.status(403).json({ error: 'Access denied: Admin or Moderator role required' })
    }

    const submission = await CrackSubmission.findOrFail(params.id)
    const action = request.input('action') || request.input('status') // 'verify'/'verified' or 'reject'/'rejected'

    if (action === 'verify' || action === 'verified') {
      submission.verificationStatus = 'verified'
      if (!submission.karmaAwarded) {
        submission.karmaAwarded = true
        const submitter = await User.find(submission.userId)
        if (submitter) {
          submitter.karma = (submitter.karma || 0) + 50
          await submitter.save()
        }
      }

      const crack = await GameCrack.updateOrCreate(
        { slug: submission.slug },
        {
          gameId: submission.gameId,
          gameTitle: submission.gameTitle,
          slug: submission.slug,
          drmProtection: submission.drmProtection,
          status: submission.proposedStatus,
          sceneGroup: submission.sceneGroup || 'Moderator Verified',
          crackDate: submission.crackDate || DateTime.now(),
          daysUntilCrack:
            submission.proposedStatus === 'cracked' ? 'Confirmed Genuine' : 'Uncracked (Active)',
          notes: submission.notes || 'Audited and certified by GamerBase moderation team.',
        }
      )

      // Dispatch CrackUpdated event to queue email dispatch
      await emitter.emit('crack:updated', new CrackUpdated(crack))

      await submission.save()
      socketService.broadcastCrackStatusUpdated(crack)
      socketService.broadcastCrackSubmissionVote(submission.id, {
        upvotesCount: submission.upvotesCount,
        downvotesCount: submission.downvotesCount,
        score: submission.score,
        verificationStatus: 'verified',
        karmaAwarded: true,
        crack,
      })

      await eventLoggerService.log({
        event: 'CRACK_SUBMISSION_VERIFIED',
        category: 'cracks',
        severity: 'info',
        actorId: admin.id,
        actor: admin.email,
        targetType: 'crack_submission',
        targetId: submission.id,
        ip: request.ip(),
        details: `Verified community crack report #${submission.id} for "${submission.gameTitle}" (${submission.proposedStatus.toUpperCase()})`,
      })

      return response.ok({ message: `Submission #${submission.id} certified as VERIFIED`, submission: submission.serialize() })
    } else {
      submission.verificationStatus = 'rejected'
      await submission.save()
      socketService.broadcastCrackSubmissionVote(submission.id, {
        upvotesCount: submission.upvotesCount,
        downvotesCount: submission.downvotesCount,
        score: submission.score,
        verificationStatus: 'rejected',
      })

      await eventLoggerService.log({
        event: 'CRACK_SUBMISSION_REJECTED',
        category: 'cracks',
        severity: 'warning',
        actorId: admin.id,
        actor: admin.email,
        targetType: 'crack_submission',
        targetId: submission.id,
        ip: request.ip(),
        details: `Rejected community crack report #${submission.id} for "${submission.gameTitle}"`,
      })

      return response.ok({ message: `Submission #${submission.id} marked as REJECTED`, submission: submission.serialize() })
    }
  }

  /**
   * Admin review alias for PATCH /api/v1/admin/crack-submissions/:id/status
   */
  async adminReview(ctx: HttpContext) {
    return this.moderate(ctx)
  }

  /**
   * Delete a crack submission
   * DELETE /api/v1/admin/crack-submissions/:id
   */
  async destroy({ auth, params, response }: HttpContext) {
    const admin = auth.getUserOrFail()
    if (!['admin', 'moderator'].includes(admin.role)) {
      return response.status(403).json({ error: 'Access denied: Admin or Moderator role required' })
    }
    const submission = await CrackSubmission.findOrFail(params.id)
    await submission.delete()
    return response.ok({ message: `Submission #${params.id} deleted` })
  }
}
