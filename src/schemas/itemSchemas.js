import { z } from 'zod'
import { money, requiredNumber } from '@/schemas/common'

export const itemSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, 'Code is required')
    .max(20, 'Max 20 characters')
    .regex(/^[A-Za-z0-9-]+$/, "Only letters, digits and '-'"),
  name: z.string().trim().min(1, 'Name is required').max(100, 'Max 100 characters'),
  categoryId: z.string().min(1, 'Category is required'),
  sellingPrice: money('Selling price is required').refine((v) => v > 0, 'Selling price must be greater than 0'),
  costPrice: money('Cost price is required'),
  available: z.boolean(),
  active: z.boolean(),
})

export const categorySchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(50, 'Max 50 characters'),
  displayOrder: requiredNumber('Order is required')
    .refine((v) => Number.isInteger(v) && v >= 0, 'Whole number, 0 or more'),
  active: z.boolean(),
})
