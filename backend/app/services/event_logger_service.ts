import EventLog from '#models/event_log'
import User from '#models/user'
import BenchmarkSubmission from '#models/benchmark_submission'
import CrackSubmission from '#models/crack_submission'
import GameCrack from '#models/game_crack'
import CommunityPost from '#models/community_post'
import Notification from '#models/notification'

export interface LogEventInput {
  event: string
  category?: string
  severity?: 'info' | 'warning' | 'error'
  actorId?: number | null
  actor: string
  targetType?: string | null
  targetId?: string | number | null
  ip?: string
  details: string
  metadata?: Record<string, any> | null
}

class EventLoggerService {
  private seeded = false

  /**
   * Record a platform or administrative event in PostgreSQL
   */
  public async log(input: LogEventInput): Promise<EventLog | null> {
    try {
      const entry = await EventLog.create({
        event: input.event,
        category: input.category || 'system',
        severity: input.severity || 'info',
        actorId: input.actorId ?? null,
        actor: input.actor || 'System',
        targetType: input.targetType || null,
        targetId: input.targetId !== undefined && input.targetId !== null ? String(input.targetId) : null,
        ip: input.ip || '127.0.0.1',
        details: input.details,
        metadata: input.metadata || null,
      })
      return entry
    } catch (err: any) {
      console.warn('[EventLoggerService] Failed to record event log:', err.message)
      return null
    }
  }

  /**
   * Backfill initial audit logs from existing database activity if event_logs table is empty
   */
  public async ensureInitialLogsSeeded(): Promise<void> {
    if (this.seeded) return
    try {
      const countRes = await EventLog.query().count('* as total')
      const count = Number(countRes[0]?.$extras?.total || 0)
      if (count >= 5) {
        this.seeded = true
        return
      }

      const [users, benchmarks, crackSubs, cracks, posts, notifications] = await Promise.all([
        User.query().orderBy('created_at', 'desc').limit(10),
        BenchmarkSubmission.query().preload('user').preload('game').preload('gpu').orderBy('created_at', 'desc').limit(12),
        CrackSubmission.query().preload('user').orderBy('created_at', 'desc').limit(8),
        GameCrack.query().orderBy('updated_at', 'desc').limit(8),
        CommunityPost.query().preload('author').preload('board').orderBy('created_at', 'desc').limit(8),
        Notification.query().preload('user').orderBy('created_at', 'desc').limit(8),
      ])

      const rowsToInsert: Array<Partial<EventLog>> = []

      for (const u of users) {
        rowsToInsert.push({
          event: u.role === 'admin' || u.role === 'moderator' ? 'PRIVILEGED_ACCOUNT_ACTIVE' : 'USER_REGISTERED',
          category: 'auth',
          severity: u.role === 'admin' || u.role === 'moderator' ? 'warning' : 'info',
          actorId: u.id,
          actor: u.email,
          targetType: 'user',
          targetId: String(u.id),
          ip: '127.0.0.1',
          details: `${u.fullName || u.email} registered with role '${u.role.toUpperCase()}'`,
          createdAt: u.createdAt,
        })
      }

      for (const b of benchmarks) {
        rowsToInsert.push({
          event: b.isVerified ? 'BENCHMARK_CERTIFIED' : 'BENCHMARK_SUBMITTED',
          category: 'benchmarks',
          severity: 'info',
          actorId: b.userId,
          actor: b.user?.fullName || b.user?.email || 'Community Gamer',
          targetType: 'benchmark',
          targetId: String(b.id),
          ip: '127.0.0.1',
          details: `${b.isVerified ? 'Certified' : 'Submitted'} ${b.game?.title || 'PC Game'} (${b.gpu?.model || 'GPU'} @ ${b.resolution} ${b.graphicsPreset} — ${b.avgFps} FPS)`,
          createdAt: b.createdAt,
        })
      }

      for (const cs of crackSubs) {
        rowsToInsert.push({
          event: cs.verificationStatus === 'rejected' ? 'CRACK_REPORT_REJECTED' : 'CRACK_REPORT_FILED',
          category: 'cracks',
          severity: cs.verificationStatus === 'rejected' ? 'error' : 'warning',
          actorId: cs.userId,
          actor: cs.user?.fullName || cs.user?.email || 'Community Reporter',
          targetType: 'crack_submission',
          targetId: String(cs.id),
          ip: '127.0.0.1',
          details: `${cs.gameTitle} proposed as ${cs.proposedStatus?.toUpperCase()} (${cs.drmProtection || 'DRM'}) [${cs.verificationStatus.toUpperCase()}]`,
          createdAt: cs.createdAt,
        })
      }

      for (const c of cracks) {
        rowsToInsert.push({
          event: 'DRM_STATUS_RECORD',
          category: 'cracks',
          severity: c.status === 'uncracked' ? 'warning' : 'info',
          actorId: null,
          actor: c.sceneGroup || 'System Tracker',
          targetType: 'crack',
          targetId: String(c.id),
          ip: 'internal',
          details: `${c.gameTitle} tracked as ${c.status.toUpperCase()} (${c.drmProtection || 'DRM'})`,
          createdAt: c.updatedAt || c.createdAt,
        })
      }

      for (const p of posts) {
        rowsToInsert.push({
          event: p.isSolution ? 'STUTTER_FIX_VERIFIED' : 'COMMUNITY_THREAD_CREATED',
          category: 'community',
          severity: 'info',
          actorId: p.userId,
          actor: p.author?.fullName || 'Community Member',
          targetType: 'post',
          targetId: String(p.id),
          ip: '127.0.0.1',
          details: `[r/${p.board?.slug || 'pc-gaming'}] ${p.title}`,
          createdAt: p.createdAt,
        })
      }

      for (const n of notifications) {
        rowsToInsert.push({
          event: 'SYSTEM_NOTIFICATION_DISPATCH',
          category: 'communications',
          severity: 'info',
          actorId: n.userId,
          actor: n.user?.email || 'Broadcast Channel',
          targetType: 'notification',
          targetId: String(n.id),
          ip: 'internal',
          details: `${n.title}: ${n.message}`,
          createdAt: n.createdAt,
        })
      }

      if (rowsToInsert.length > 0) {
        await EventLog.createMany(rowsToInsert)
      }
      this.seeded = true
    } catch (err: any) {
      console.warn('[EventLoggerService] Seed initial logs skipped:', err.message)
    }
  }
}

export const eventLoggerService = new EventLoggerService()
