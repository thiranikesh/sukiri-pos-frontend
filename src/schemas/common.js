import { z } from 'zod'

const toNumber = (v) => (v === '' || v === null || v === undefined ? undefined : Number(v))

/** A required number from a text input ("" -> "Required"). */
export const requiredNumber = (message = 'Required') => z.preprocess(toNumber, z.number({ error: message }))

/** An optional number from a text input ("" -> undefined). */
export const optionalNumber = () => z.preprocess(toNumber, z.number({ error: 'Must be a number' }).optional())

/** A non-negative money amount with at most 2 decimals. */
export const money = (message = 'Required') =>
  requiredNumber(message)
    .refine((v) => v >= 0, 'Cannot be negative')
    .refine((v) => /^\d+(\.\d{1,2})?$/.test(String(v)), 'Max 2 decimal places')

export const optionalText = (max) => z.string().trim().max(max, `Max ${max} characters`).optional().or(z.literal(''))

export const phone = z.string().trim().regex(/^0\d{9}$/, 'Phone must be 10 digits starting with 0 (e.g. 0771234567)')
