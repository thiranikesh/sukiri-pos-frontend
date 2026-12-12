import { formatAmount, formatDateTime, humanize } from '@/lib/formatters'

function Row({ left, right, bold, className = '' }) {
  return (
    <div className={`flex justify-between gap-2 ${bold ? 'font-bold' : ''} ${className}`}>
      <span className="min-w-0">{left}</span>
      <span className="shrink-0 tabular-nums">{right}</span>
    </div>
  )
}

const TITLES = { copy: '*** COPY ***', prebill: '*** GUEST CHECK - NOT A RECEIPT ***' }

/** 80mm customer bill (spec §4.8). variant: undefined | 'copy' | 'prebill'. */
export default function BillReceipt({ bill, variant }) {
  const o = bill.order
  const saved = Number(o.discountTotal)
  const cashPayments = o.payments.filter((p) => p.method === 'CASH')
  const totalChange = cashPayments.reduce((s, p) => s + Number(p.changeGiven || 0), 0)

  return (
    <div className="receipt-page">
      <div className="text-center">
        <p className="text-base font-bold uppercase">{bill.hotelName}</p>
        {bill.address && <p>{bill.address}</p>}
        {bill.phone && <p>Tel: {bill.phone}</p>}
        {bill.taxRegistrationNo && <p>{o.taxName} Reg: {bill.taxRegistrationNo}</p>}
        {(TITLES[variant] || o.status === 'VOIDED') && (
          <p className="mt-1 font-bold">{o.status === 'VOIDED' ? '*** VOIDED ***' : TITLES[variant]}</p>
        )}
      </div>
      <hr />
      <Row left="Bill No" right={o.billNo} />
      <Row left="Date" right={formatDateTime(o.paidAt || o.createdAt)} />
      <Row left="Type" right={`${humanize(o.orderType).toUpperCase()}${o.tableName ? `  Table: ${o.tableName}` : ''}`} />
      <Row left="Cashier" right={o.settledByName || o.createdByName} />
      {o.customerName && <Row left="Customer" right={`${o.customerName} (${o.customerPhone})`} />}
      {o.orderType === 'DELIVERY' && o.deliveryAddress && (
        <p className="mt-1">Deliver to: {o.deliveryAddress}</p>
      )}
      <hr />
      <div className="grid grid-cols-[1fr_auto_auto_auto] gap-x-2 font-bold">
        <span>Item</span>
        <span className="text-right">Qty</span>
        <span className="text-right">Price</span>
        <span className="text-right">Amount</span>
      </div>
      <hr />
      {o.lines.map((l) => (
        <div key={l.id}>
          <div className="grid grid-cols-[1fr_auto_auto_auto] gap-x-2">
            <span className="break-words">{l.itemName}</span>
            <span className="text-right tabular-nums">{l.quantity}</span>
            <span className="text-right tabular-nums">{formatAmount(l.unitPrice)}</span>
            <span className="text-right tabular-nums">{formatAmount(l.lineSubtotal)}</span>
          </div>
          {l.discountType !== 'NONE' && Number(l.discountAmount) > 0 && (
            <Row
              className="pl-2"
              left={`Disc ${l.discountType === 'PERCENT' ? `${Number(l.discountValue)}%` : ''}`}
              right={`-${formatAmount(l.discountAmount)}`}
            />
          )}
        </div>
      ))}
      <hr />
      <Row left="Sub Total" right={formatAmount(o.subtotal)} />
      {Number(o.serviceCharge) > 0 && (
        <Row left={`Service Charge (${Number(o.serviceChargeRate)}%)`} right={formatAmount(o.serviceCharge)} />
      )}
      {Number(o.deliveryFee) > 0 && <Row left="Delivery Fee" right={formatAmount(o.deliveryFee)} />}
      {Number(o.taxAmount) > 0 && <Row left={`${o.taxName} (${Number(o.taxRate)}%)`} right={formatAmount(o.taxAmount)} />}
      <hr className="double" />
      <Row left="TOTAL" right={`Rs. ${formatAmount(o.grandTotal)}`} bold className="text-sm" />
      <hr className="double" />
      {variant !== 'prebill' &&
        o.payments.map((p) => (
          <div key={p.id}>
            <Row
              left={`${humanize(p.method)}${p.reference ? ` (${p.reference})` : ''}`}
              right={formatAmount(p.method === 'CASH' ? p.tendered : p.amount)}
            />
          </div>
        ))}
      {variant !== 'prebill' && totalChange > 0 && <Row left="Change" right={formatAmount(totalChange)} />}
      {variant !== 'prebill' && o.payments.length > 0 && <hr />}
      {saved > 0 && <p className="text-center">You saved Rs. {formatAmount(saved)}</p>}
      {bill.billFooter && <p className="mt-1 text-center">{bill.billFooter}</p>}
    </div>
  )
}
