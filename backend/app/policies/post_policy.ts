import User from '#models/user'
import CommunityPost from '#models/community_post'
import { BasePolicy } from '@adonisjs/bouncer'

export default class PostPolicy extends BasePolicy {
  public before(user: User | null): boolean | undefined {
    if (user && user.isAdmin) {
      return true
    }
  }

  public update(user: User, post: CommunityPost): boolean {
    return user.id === post.userId || user.isModerator
  }

  public delete(user: User, post: CommunityPost): boolean {
    return user.id === post.userId || user.isModerator
  }

  public pin(user: User): boolean {
    return user.isModerator
  }

  public lock(user: User): boolean {
    return user.isModerator
  }
}
