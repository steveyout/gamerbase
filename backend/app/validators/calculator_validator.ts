import vine from '@vinejs/vine'

export const bottleneckCalculatorValidator = vine.compile(
  vine.object({
    cpuId: vine.number().positive(),
    gpuId: vine.number().positive(),
    targetResolution: vine.enum(['1080p', '1440p', '4k'] as const),
    workload: vine.enum(['general_gaming', 'cpu_heavy_simulation', 'gpu_heavy_aaa'] as const).optional(),
  })
)

export const psuCalculatorValidator = vine.compile(
  vine.object({
    cpuId: vine.number().positive().optional(),
    cpuCustomWatts: vine.number().min(10).max(500).optional(),
    gpuId: vine.number().positive().optional(),
    gpuCustomWatts: vine.number().min(20).max(1000).optional(),
    ramSticks: vine.number().min(1).max(8).optional(),
    nvmeDrives: vine.number().min(0).max(8).optional(),
    sataDrives: vine.number().min(0).max(12).optional(),
    caseFans: vine.number().min(0).max(20).optional(),
    hasAioCooler: vine.boolean().optional(),
    isOverclocked: vine.boolean().optional(),
    includeAgingMargin: vine.boolean().optional(),
  })
)

export const displayBandwidthValidator = vine.compile(
  vine.object({
    horizontalPixels: vine.number().min(640).max(15360),
    verticalPixels: vine.number().min(480).max(8640),
    refreshRateHz: vine.number().min(30).max(1000),
    colorBitDepth: vine.enum([8, 10, 12] as const),
    chromaSubsampling: vine.enum(['4:4:4', '4:2:2', '4:2:0'] as const),
    hasHdr: vine.boolean(),
  })
)
