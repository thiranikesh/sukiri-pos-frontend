import { z } from 'zod'
import { formatMoney } from '@/lib/formatters'
import { lineDiscountAmount, lineSubtotal, round2 } from '@/lib/orderCalc'
import { money, optionalNumber, optionalText, requiredNumber } from '@/schemas/common'

/** Line editor schema. Needs the line's unit price and already-sent quantity for its rules (ORD-04/05). */
export function makeLineSchema({ unitPrice, kotSentQty }) {
  return z
    .object({
      quantity: requiredNumber('Quantity is required').refine(
        (v) => Number.isInteger(v) && v >= 1 && v <= 999,
        'Quantity must be 1–999',
      ),
      note: optionalText(150),
      discountType: z.enum(['NONE', 'PERCENT', 'FIXED']),
      discountValue: optionalNumber(),
      discountReason: optionalText(255),
      reason: optionalText(255),
    })
    .superRefine((v, ctx) => {
      if (v.discountType !== 'NONE') {
        const value = v.discountValue ?? 0
        if (value < 0) ctx.addIssue({ code: 'custom', path: ['discountValue'], message: 'Cannot be negative' })
        if (v.discountType === 'PERCENT' && value > 100) {
          ctx.addIssue({ code: 'custom', path: ['discountValue'], message: 'Percentage must be 0–100' })
        }
        const subtotal = lineSubtotal(unitPrice, v.quantity || 0)
        if (v.discountType === 'FIXED' && lineDiscountAmount(subtotal, 'FIXED', value) > subtotal) {
          ctx.addIssue({
            code: 'custom',
            path: ['discountValue'],
            message: `Cannot be more than the line subtotal (${formatMoney(subtotal)})`,
          })
        }
      }
      if (v.quantity < kotSentQty && !(v.reason && v.reason.trim().length >= 3)) {
        ctx.addIssue({
          code: 'custom',
          path: ['reason'],
          message: `${kotSentQty} already sent to the kitchen. Give a reason to reduce it.`,
        })
      }
    })
}

/** Payment dialog schema: the payments must add up to exactly the balance due. */
export function makePaymentSchema(balanceDue) {
  return z
    .object({
      payments: z
        .array(
          z
            .object({
              method: z.enum(['CASH', 'CARD', 'ONLINE']),
              amount: money('Amount is required').refine((v) => v > 0, 'Must be more than 0'),
              tendered: optionalNumber(),
              reference: optionalText(50),
            })
            .superRefine((p, ctx) => {
              if (p.method === 'CASH' && p.tendered !== undefined && p.tendered < p.amount) {
                ctx.addIssue({ code: 'custom', path: ['tendered'], message: 'Less than the cash amount' })
              }
            }),
        )
        .min(1, 'Add a payment'),
    })
    .superRefine((v, ctx) => {
      const sum = round2(v.payments.reduce((s, p) => s + (Number(p.amount) || 0), 0))
      if (sum !== round2(balanceDue)) {
        ctx.addIssue({
          code: 'custom',
          path: ['payments'],
          message: `Payments must add up to ${formatMoney(balanceDue)} (currently ${formatMoney(sum)})`,
        })
      }
    })
}
