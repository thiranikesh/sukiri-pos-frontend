import { format, isValid, parseISO } from 'date-fns'

const amountFormat = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/** 1234.5 -> "1,234.50" */
export function formatAmount(value) {
  const n = Number(value ?? 0)
  return amountFormat.format(Number.isFinite(n) ? n : 0)
}

/** 1234.5 -> "Rs. 1,234.50" */
export function formatMoney(value) {
  return `Rs. ${formatAmount(value)}`
}

function toDate(value) {
  if (!value) return null
  const d = value instanceof Date ? value : parseISO(value)
  return isValid(d) ? d : null
}

/** ISO -> "12/12/2026 08:41 PM" */
export function formatDateTime(value) {
  const d = toDate(value)
  return d ? format(d, 'dd/MM/yyyy hh:mm a') : '—'
}

/** ISO -> "12/12/2026" */
export function formatDate(value) {
  const d = toDate(value)
  return d ? format(d, 'dd/MM/yyyy') : '—'
}

/** ISO -> "08:41 PM" */
export function formatTime(value) {
  const d = toDate(value)
  return d ? format(d, 'hh:mm a') : '—'
}

/** (2.5, 'KG') -> "2.500 KG" */
export function formatQty(value, unit) {
  const n = Number(value ?? 0)
  const text = n.toLocaleString('en-US', {
    minimumFractionDigits: unit === 'PCS' ? 0 : 3,
    maximumFractionDigits: 3,
  })
  return `${text}${unit ? ` ${unit}` : ''}`
}

/** 45 -> "45.00%", null -> "—" */
export function formatPercent(value) {
  if (value === null || value === undefined || value === '') return '—'
  return `${Number(value).toFixed(2)}%`
}

/** Date -> "2026-12-12" (what the API expects for date params) */
export function toIsoDate(date) {
  return format(date, 'yyyy-MM-dd')
}

/** ("2026-12-06", "2026-12-12") -> "06/12/2026 – 12/12/2026"; one day -> "12/12/2026" */
export function formatRange(from, to) {
  if (!from) return ''
  return from === to ? formatDate(from) : `${formatDate(from)} – ${formatDate(to)}`
}

/** "DINE_IN" -> "Dine-in" */
export function humanize(value) {
  if (!value) return ''
  const s = value.toLowerCase().replace(/_/g, value === 'DINE_IN' ? '-' : ' ')
  return s.charAt(0).toUpperCase() + s.slice(1)
}
