import { BaseEvent } from '@adonisjs/core/events'
import GameCrack from '#models/game_crack'

export default class CrackUpdated extends BaseEvent {
  constructor(
    public crack: GameCrack,
    public previousStatus?: string
  ) {
    super()
  }
}
