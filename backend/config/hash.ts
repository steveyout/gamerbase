import { defineConfig, drivers } from '@adonisjs/core/hash'

/**
 * Hashing configuration.
 *
 * Configured with Argon2 as the primary hasher, with scrypt fallback.
 */
const hashConfig = defineConfig({
  /**
   * Default hasher used by the application.
   */
  default: 'argon',

  list: {
    /**
     * Argon2 is the winner of the Password Hashing Competition (PHC).
     * Provides state-of-the-art resistance against GPU/ASIC cracking.
     */
    argon: drivers.argon2({
      variant: 'id',
      version: 0x13,
      iterations: 3,
      memory: 65536,
      parallelism: 4,
    }),

    /**
     * Scrypt is memory-hard, kept for backward compatibility.
     */
    scrypt: drivers.scrypt({
      cost: 16384,
      blockSize: 8,
      parallelization: 1,
      maxMemory: 33554432,
    }),
  },
})

export default hashConfig

/**
 * Inferring types for the list of hashers you have configured
 * in your application.
 */
declare module '@adonisjs/core/types' {
  export interface HashersList extends InferHashers<typeof hashConfig> {}
}
