import { z } from 'zod'
import { optionalText, phone } from '@/schemas/common'

export const customerSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100, 'Max 100 characters'),
  phone,
  address: optionalText(255),
  notes: optionalText(255),
})
