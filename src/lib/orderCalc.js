/**
 * Client-side preview of the order formulas (spec §6.1). The backend recalculates every total;
 * these helpers only show live numbers while the user edits a line.
 */
const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100

export function lineSubtotal(unitPrice, quantity) {
  return round2(Number(unitPrice) * Number(quantity))
}

export function lineDiscountAmount(subtotal, type, value) {
  const v = Number(value) || 0
  if (!type || type === 'NONE' || v <= 0) return 0
  return type === 'PERCENT' ? round2((subtotal * v) / 100) : round2(v)
}

export { round2 }
