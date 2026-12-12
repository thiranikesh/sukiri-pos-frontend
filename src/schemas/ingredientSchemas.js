import { z } from 'zod'
import { MOVEMENT_TYPES, UNITS } from '@/lib/constants'
import { money, optionalNumber, optionalText, requiredNumber } from '@/schemas/common'

const threeDecimals = (v) => v === undefined || /^\d+(\.\d{1,3})?$/.test(String(v))

/** A non-negative quantity with at most 3 decimals. */
const quantity = (message = 'Required') =>
  requiredNumber(message)
    .refine((v) => v >= 0, 'Cannot be negative')
    .refine(threeDecimals, 'Max 3 decimal places')

export const ingredientSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100, 'Max 100 characters'),
  unit: z.enum(UNITS, { error: 'Unit is required' }),
  reorderLevel: quantity('Reorder level is required'),
  unitCost: money('Unit cost is required'),
  supplier: optionalText(100),
  active: z.boolean(),
  openingQuantity: optionalNumber()
    .refine((v) => v === undefined || v >= 0, 'Cannot be negative')
    .refine(threeDecimals, 'Max 3 decimal places'),
})

/**
 * PURCHASE/USAGE/WASTAGE: quantity > 0. ADJUSTMENT: the counted quantity (may be 0).
 * USAGE/WASTAGE may not exceed the current stock (spec STK-04); the server checks it too.
 */
export const makeMovementSchema = (currentQuantity) =>
  z
    .object({
      type: z.enum(MOVEMENT_TYPES),
      quantity: quantity('Quantity is required'),
      unitCost: optionalNumber(),
      note: optionalText(255),
    })
    .superRefine((v, ctx) => {
      if (v.type !== 'ADJUSTMENT' && !(v.quantity > 0)) {
        ctx.addIssue({ code: 'custom', path: ['quantity'], message: 'Must be greater than 0' })
      }
      if ((v.type === 'USAGE' || v.type === 'WASTAGE') && v.quantity > Number(currentQuantity)) {
        ctx.addIssue({ code: 'custom', path: ['quantity'], message: `Only ${Number(currentQuantity)} in stock` })
      }
      if (v.type === 'ADJUSTMENT' && v.quantity === Number(currentQuantity)) {
        ctx.addIssue({ code: 'custom', path: ['quantity'], message: 'Same as the current quantity' })
      }
      if (v.type === 'PURCHASE') {
        if (v.unitCost === undefined) {
          ctx.addIssue({ code: 'custom', path: ['unitCost'], message: 'Unit cost is required for a purchase' })
        } else if (v.unitCost < 0 || !/^\d+(\.\d{1,2})?$/.test(String(v.unitCost))) {
          ctx.addIssue({ code: 'custom', path: ['unitCost'], message: 'Non-negative, max 2 decimals' })
        }
      }
    })
