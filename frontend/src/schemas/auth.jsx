import { z } from 'zod'

const email = z.string().trim().toLowerCase().max(254).pipe(z.email('Enter a valid email address.'))
const password = z.string().min(6, 'Use at least 6 characters.').refine(
  value => new TextEncoder().encode(value).length <= 72, 'Use at most 72 bytes for your password.',
)
const confirm = fields => z.strictObject({ ...fields, password, confirmPassword: z.string() })
  .refine(data => data.password === data.confirmPassword, {
    path: ['confirmPassword'], message: 'Passwords do not match.',
  })

export const schemas = {
  login: z.strictObject({ email, password }),
  register: confirm({ name: z.string().trim().min(1, 'Enter your name.').max(50), email }),
  forgot: z.strictObject({ email }),
  reset: confirm({ code: z.string().trim().regex(/^[a-f0-9]{64}$/, 'Paste the full 64-character code from your email.') }),
  profile: z.strictObject({
    name: z.string().trim().min(1, 'Enter a name.').max(50),
    email: z.string().trim().toLowerCase().max(254).pipe(z.email('Enter a valid email address.')),
  }),
  changePassword: z.strictObject({
    currentPassword: password,
    newPassword: password,
    confirmPassword: z.string(),
  }).refine(data => data.newPassword === data.confirmPassword, {
    path: ['confirmPassword'], message: 'Passwords do not match.',
  }),
}

export function avatarError(file) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return 'Choose a JPEG, PNG or WebP image.'
  if (!file.size || file.size > 2 * 1024 * 1024) return 'Choose a nonempty image up to 2 MiB.'
  return ''
}
