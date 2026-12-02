import { Redis } from 'ioredis'
import { redisConfig } from '#config/redis'

class RedisService {
  private client: Redis | null = null
  private memoryFallback: Map<string, { value: string; expiry: number | null }> = new Map()
  private isConnected: boolean = false

  constructor() {
    this.init()
  }

  private init() {
    try {
      this.client = new Redis({
        ...redisConfig,
        lazyConnect: true,
        enableOfflineQueue: false,
      })

      this.client
        .connect()
        .then(() => {
          this.isConnected = true
        })
        .catch(() => {
          this.isConnected = false
        })

      this.client.on('error', () => {
        this.isConnected = false
      })

      this.client.on('connect', () => {
        this.isConnected = true
      })
    } catch {
      this.isConnected = false
    }
  }

  public get isOnline(): boolean {
    return this.isConnected
  }

  public getClient(): Redis | null {
    return this.client
  }

  public disconnect(): void {
    try {
      this.client?.disconnect()
    } catch {
      // ignore disconnect errors during CLI shutdown
    }
    this.isConnected = false
  }

  async get(key: string): Promise<string | null> {
    if (this.isConnected && this.client) {
      try {
        return await this.client.get(key)
      } catch {
        // fallback to memory
      }
    }

    const item = this.memoryFallback.get(key)
    if (!item) return null
    if (item.expiry && Date.now() > item.expiry) {
      this.memoryFallback.delete(key)
      return null
    }
    return item.value
  }

  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    if (this.isConnected && this.client) {
      try {
        if (ttlSeconds) {
          await this.client.set(key, value, 'EX', ttlSeconds)
        } else {
          await this.client.set(key, value)
        }
        return
      } catch {
        // fallback
      }
    }

    const expiry = ttlSeconds ? Date.now() + ttlSeconds * 1000 : null
    this.memoryFallback.set(key, { value, expiry })
  }

  async del(key: string): Promise<void> {
    if (this.isConnected && this.client) {
      try {
        await this.client.del(key)
        return
      } catch {
        // fallback
      }
    }
    this.memoryFallback.delete(key)
  }

  async delPattern(pattern: string): Promise<void> {
    if (this.isConnected && this.client) {
      try {
        // Note: ioredis automatically attaches keyPrefix to keys
        const fullPattern = redisConfig.keyPrefix ? `${redisConfig.keyPrefix}${pattern}` : pattern
        const stream = this.client.scanStream({
          match: fullPattern,
          count: 100,
        })

        const keysToDelete: string[] = []
        for await (const resultKeys of stream) {
          if (Array.isArray(resultKeys) && resultKeys.length > 0) {
            // Strip the prefix when passing to client.del because ioredis reapplies it
            const prefix = redisConfig.keyPrefix || ''
            for (const k of resultKeys) {
              keysToDelete.push(prefix && k.startsWith(prefix) ? k.slice(prefix.length) : k)
            }
          }
        }

        if (keysToDelete.length > 0) {
          await this.client.del(...keysToDelete)
        }
      } catch {
        // fallback to memory pattern matching
      }
    }

    // Clean memory fallback
    const regex = new RegExp(`^${pattern.replace(/\*/g, '.*')}$`)
    for (const key of this.memoryFallback.keys()) {
      if (regex.test(key)) {
        this.memoryFallback.delete(key)
      }
    }
  }

  async has(key: string): Promise<boolean> {
    const val = await this.get(key)
    return val !== null
  }

  async remember<T>(key: string, ttlSeconds: number, callback: () => Promise<T>): Promise<T> {
    const cached = await this.get(key)
    if (cached) {
      try {
        return JSON.parse(cached) as T
      } catch {
        return cached as unknown as T
      }
    }

    const fresh = await callback()
    if (fresh !== undefined) {
      await this.set(key, JSON.stringify(fresh), ttlSeconds)
    }
    return fresh
  }
}

export const redisService = new RedisService()
