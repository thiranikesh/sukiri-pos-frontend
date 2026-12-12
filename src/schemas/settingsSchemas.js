import { z } from 'zod'
import { money, optionalText, requiredNumber } from '@/schemas/common'

const rate = (label) =>
  requiredNumber(`${label} is required`)
    .refine((v) => v >= 0 && v <= 100, `${label} must be between 0 and 100`)
    .refine((v) => /^\d+(\.\d{1,2})?$/.test(String(v)), 'Max 2 decimal places')

export const settingsSchema = z.object({
  hotelName: z.string().trim().min(1, 'Hotel name is required').max(100),
  address: optionalText(255),
  phone: optionalText(30),
  taxRegistrationNo: optionalText(50),
  taxName: z.string().trim().min(1, 'Tax name is required').max(20),
  taxRate: rate('Tax rate'),
  serviceChargeRate: rate('Service charge'),
  defaultDeliveryFee: money('Delivery fee is required'),
  billFooter: optionalText(255),
})

export const tableSchema = z.object({
  name: z.string().trim().min(1, 'Table name is required').max(20, 'Max 20 characters'),
  active: z.boolean(),
})
