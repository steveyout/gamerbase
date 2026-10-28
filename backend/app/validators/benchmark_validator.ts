import vine from '@vinejs/vine'

export const createBenchmarkValidator = vine.compile(
  vine.object({
    gameId: vine.number().positive(),
    cpuId: vine.number().positive(),
    gpuId: vine.number().positive(),
    ramGb: vine.number().min(4).max(512),
    resolution: vine.enum(['1080p', '1440p', '4k'] as const),
    graphicsPreset: vine.enum(['low', 'medium', 'high', 'ultra'] as const),
    avgFps: vine.number().min(1).max(1000),
    minFps1Percent: vine.number().min(0).max(1000),
    minFps01Percent: vine.number().min(0).max(1000),
    os: vine.string().maxLength(100).optional(),
    notes: vine.string().maxLength(1000).optional(),
    turnstileToken: vine.string().optional(),
  })
)
