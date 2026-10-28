import { Bouncer } from '@adonisjs/bouncer'
import User from '#models/user'

/**
 * Super Admin ability: grants access to platform-level commands
 */
export const adminOnly = Bouncer.ability((user: User) => {
  return user.role === 'admin'
})

/**
 * Moderator or Admin: grants access to community and content management
 */
export const moderatorOrAdmin = Bouncer.ability((user: User) => {
  return user.role === 'admin' || user.role === 'moderator'
})

/**
 * Manage game catalog and IGDB sync
 */
export const manageGames = Bouncer.ability((user: User) => {
  return user.role === 'admin' || user.role === 'moderator'
})

/**
 * Manage hardware specifications (CPUs, GPUs, Synthetic Tiers)
 */
export const manageHardware = Bouncer.ability((user: User) => {
  return user.role === 'admin'
})

/**
 * Manage users, roles, bans, and ACL permissions
 */
export const manageUsers = Bouncer.ability((user: User) => {
  return user.role === 'admin'
})

/**
 * Manage DRM Crack status and scene group attributions
 */
export const manageCracks = Bouncer.ability((user: User) => {
  return user.role === 'admin' || user.role === 'moderator'
})

/**
 * Manage broadcast notifications and alert dispatches
 */
export const manageNotifications = Bouncer.ability((user: User) => {
  return user.role === 'admin'
})

/**
 * Audit and verify crowdsourced framerate benchmarks
 */
export const verifyBenchmarks = Bouncer.ability((user: User) => {
  return user.role === 'admin' || user.role === 'moderator'
})
