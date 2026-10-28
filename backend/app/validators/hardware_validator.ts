import vine from '@vinejs/vine'

export const compatibilityCheckValidator = vine.compile(
  vine.object({
    cpuId: vine.number().positive().optional(),
    cpuModel: vine.string().maxLength(150).optional(),
    cpuCores: vine.number().min(1).max(128).optional(),
    gpuId: vine.number().positive().optional(),
    gpuModel: vine.string().maxLength(150).optional(),
    ramGb: vine.number().min(1).max(512),
    vramMb: vine.number().min(512).max(65536).optional(),
    targetResolution: vine.enum(['1080p', '1440p', '4k'] as const).optional(),
  })
)

export const hardwareSearchValidator = vine.compile(
  vine.object({
    query: vine.string().trim().minLength(1).maxLength(100),
    type: vine.enum(['cpu', 'gpu', 'all'] as const).optional(),
  })
)
