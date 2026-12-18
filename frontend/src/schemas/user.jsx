import { z } from 'zod'

const name = z.string().trim().min(1, 'Enter a name').max(50)
const email = z.string().trim().toLowerCase().max(254).pipe(z.email('Enter a valid email address'))
const password = z.string().min(6, 'Use at least 6 characters').refine(
  value => new TextEncoder().encode(value).length <= 72, 'Use at most 72 bytes for your password.'
)
const role = z.enum(['admin', 'user'])

// POST /api/users — name, email and password are required; role and isActive are optional.
export const userCreateSchema = z.strictObject({
  name,
  email,
  password,
  role: role.optional(),
  isActive: z.boolean().optional(),
})

// PUT /api/users/:id — only name and email are editable here.
// Role, password and avatar must not be submitted through the generic update endpoint.
export const userEditSchema = z.strictObject({
  name,
  email,
})

export const userRoleSchema = role
export const userStatuses = [true, false]
