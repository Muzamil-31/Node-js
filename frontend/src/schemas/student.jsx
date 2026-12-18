import { z } from 'zod'

const numeric = z.union([z.number(), z.string().trim().min(1, 'Enter a number')]).pipe(z.coerce.number())

export const studentSchema = z.strictObject({
  name: z.string().trim().min(1, 'Enter a name').max(50),
  email: z.string().trim().toLowerCase().max(254).pipe(z.email('Enter a valid email address')),
  age: numeric.pipe(z.number().int('Enter a whole number').min(16).max(100)),
  course: z.string().trim().min(1, 'Enter a course'),
  gpa: z.preprocess(value => typeof value === 'string' && !value.trim() ? null : value,
    numeric.pipe(z.number().min(0).max(4)).nullable().optional()),
})
