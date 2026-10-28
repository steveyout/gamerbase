import User from '#models/user'
import CommunityComment from '#models/community_comment'
import { BasePolicy } from '@adonisjs/bouncer'

export default class CommentPolicy extends BasePolicy {
  public before(user: User | null): boolean | undefined {
    if (user && user.isAdmin) {
      return true
    }
  }

  public update(user: User, comment: CommunityComment): boolean {
    return user.id === comment.userId
  }

  public delete(user: User, comment: CommunityComment): boolean {
    return user.id === comment.userId || user.isModerator
  }
}
