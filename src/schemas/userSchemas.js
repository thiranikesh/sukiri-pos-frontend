import { z } from 'zod'

export const userCreateSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, 'At least 3 characters')
    .max(30, 'Max 30 characters')
    .regex(/^[A-Za-z0-9._]+$/, "Only letters, digits, '.' and '_'"),
  fullName: z.string().trim().min(1, 'Full name is required').max(100),
  role: z.enum(['ADMIN', 'CASHIER'], { error: 'Role is required' }),
  password: z.string().min(6, 'At least 6 characters').max(100),
})

export const userUpdateSchema = z.object({
  fullName: z.string().trim().min(1, 'Full name is required').max(100),
  role: z.enum(['ADMIN', 'CASHIER'], { error: 'Role is required' }),
  active: z.boolean(),
})

export const resetPasswordSchema = z.object({
  newPassword: z.string().min(6, 'At least 6 characters').max(100),
})
