import vine from '@vinejs/vine'

export const updateRigProfileValidator = vine.compile(
  vine.object({
    gpuModel: vine.string().trim().minLength(1).maxLength(150),
    cpuModel: vine.string().trim().minLength(1).maxLength(150),
    ramGb: vine.number().min(2).max(512),
    vramMb: vine.number().min(256).max(65536).optional(),
    os: vine.string().trim().maxLength(100).optional(),
  })
)
