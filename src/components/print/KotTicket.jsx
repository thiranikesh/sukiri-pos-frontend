import { formatDateTime, humanize } from '@/lib/formatters'

/** 80mm kitchen order ticket: only the quantities not sent before (spec §4.8). */
export default function KotTicket({ kot }) {
  return (
    <div className="receipt-page">
      <p className="text-center text-base font-bold">*** KITCHEN ORDER #{kot.kotNumber} ***</p>
      <div className="flex justify-between">
        <span>Bill: {kot.billNo}</span>
        <span className="font-bold">
          {humanize(kot.orderType).toUpperCase()} {kot.tableName ?? ''}
        </span>
      </div>
      <div className="flex justify-between">
        <span>{formatDateTime(kot.printedAt)}</span>
        <span>By: {kot.printedByName}</span>
      </div>
      <hr />
      {kot.lines.map((l, i) => (
        <div key={i} className="py-0.5">
          <p className="text-sm font-bold">
            {l.quantity} x {l.itemName}
          </p>
          {l.note && <p className="pl-4">&gt; {l.note}</p>}
        </div>
      ))}
      <hr />
    </div>
  )
}
