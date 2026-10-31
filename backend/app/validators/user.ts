import vine from '@vinejs/vine'
import db from '@adonisjs/lucid/services/db'
import { FieldContext } from '@vinejs/vine/types'

type UniqueOptions = {
  table: string
  column: string
}

async function unique(value: unknown, options: UniqueOptions, field: FieldContext) {
  if (typeof value !== 'string' && typeof value !== 'number') {
    return
  }

  const query = db.from(options.table).select(options.column)

  if (typeof value === 'string') {
    const cleanValue = value.trim()
    query.whereRaw(`LOWER(${options.column}) = LOWER(?)`, [cleanValue])
  } else {
    query.where(options.column, value)
  }

  const row = await query.first()

  if (row) {
    field.report('The {{ field }} has already been taken', 'database.unique', field)
  }
}

export const uniqueRule = vine.createRule(unique)

/**
 * Validator to use when performing self-signup
 */
export const signupValidator = vine.compile(
  vine.object({
    fullName: vine.string().trim().minLength(1).maxLength(100).optional(),
    firstName: vine.string().trim().maxLength(50).optional(),
    lastName: vine.string().trim().maxLength(50).optional(),
    avatarUrl: vine.string().trim().optional(),
    email: vine
      .string()
      .trim()
      .toLowerCase()
      .email()
      .maxLength(254)
      .use(uniqueRule({ table: 'users', column: 'email' })),
    password: vine.string().minLength(6).maxLength(64),
    passwordConfirmation: vine.string().minLength(6).maxLength(64).sameAs('password').optional(),
  })
)

/**
 * Validator to use before validating user credentials
 * during login
 */
export const loginValidator = vine.compile(
  vine.object({
    email: vine.string().trim().toLowerCase().email().maxLength(254),
    password: vine.string().minLength(1).maxLength(64),
  })
)

/**
 * Validator for hardware profile updates
 */
export const hardwareProfileValidator = vine.compile(
  vine.object({
    hardwareProfile: vine.object({
      gpuModel: vine.string().trim().maxLength(150).optional(),
      cpuModel: vine.string().trim().maxLength(150).optional(),
      ramGb: vine.number().min(1).max(512).optional(),
      vramMb: vine.number().min(256).max(65536).optional(),
      os: vine.string().trim().maxLength(100).optional(),
      renderer: vine.string().trim().maxLength(255).optional(),
    }),
  })
)
