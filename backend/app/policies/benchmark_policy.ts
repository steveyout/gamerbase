import User from '#models/user'
import BenchmarkSubmission from '#models/benchmark_submission'
import { BasePolicy } from '@adonisjs/bouncer'

export default class BenchmarkPolicy extends BasePolicy {
  public before(user: User | null): boolean | undefined {
    if (user && user.isAdmin) {
      return true
    }
  }

  public verify(user: User): boolean {
    return user.isModerator
  }

  public delete(user: User, benchmark: BenchmarkSubmission): boolean {
    return user.id === benchmark.userId || user.isModerator
  }
}
