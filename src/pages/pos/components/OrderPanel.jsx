import { ArrowLeftIcon, ChefHatIcon, CreditCardIcon, FilePlusIcon, ReceiptTextIcon, XCircleIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import EmptyState from '@/components/common/EmptyState'
import OrderTotals from '@/components/common/OrderTotals'
import { humanize } from '@/lib/formatters'
import CustomerPicker from '@/pages/pos/components/CustomerPicker'
import DeliveryDetails from '@/pages/pos/components/DeliveryDetails'
import OrderLineRow from '@/pages/pos/components/OrderLineRow'

/** Right-hand panel of the POS: the current (or new) order, its lines, totals and actions. */
export default function OrderPanel({
  mode,
  order,
  draft,
  busy,
  onCustomerChange,
  onDeliveryChange,
  onLineOpen,
  onLineIncrement,
  onLineDecrement,
  onSendKot,
  onPreBill,
  onCancel,
  onPay,
  onNewOrder,
  onBackToTables,
}) {
  const lines = order?.lines ?? []
  const customer = order
    ? order.customerId && { id: order.customerId, name: order.customerName, phone: order.customerPhone }
    : draft.customer
  const tableName = order?.tableName ?? draft.table?.name
  const isDelivery = mode === 'DELIVERY'

  return (
    <aside className="flex h-full min-h-0 flex-col border-l bg-card">
      <div className="space-y-3 border-b p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
              {humanize(mode)}
              {tableName && ` · Table ${tableName}`}
            </p>
            <p className="text-lg font-semibold">{order ? order.billNo : 'New order'}</p>
          </div>
          <div className="flex gap-1">
            {mode === 'DINE_IN' && (
              <Button variant="ghost" size="sm" onClick={onBackToTables} disabled={busy}>
                <ArrowLeftIcon className="size-4" /> Tables
              </Button>
            )}
            {order && (
              <Button variant="outline" size="sm" onClick={onNewOrder} disabled={busy}>
                <FilePlusIcon className="size-4" /> New
              </Button>
            )}
          </div>
        </div>
        <CustomerPicker customer={customer || null} onSelect={onCustomerChange} required={isDelivery} disabled={busy} />
        {isDelivery && (
          <DeliveryDetails
            key={`${order?.id ?? 'draft'}-${customer?.id ?? 'none'}`}
            address={order ? order.deliveryAddress : draft.deliveryAddress}
            fee={order ? order.deliveryFee : draft.deliveryFee}
            onCommit={onDeliveryChange}
            disabled={busy}
          />
        )}
      </div>

      <ScrollArea className="min-h-0 flex-1">
        <div className="px-3">
          {lines.length ? (
            lines.map((line) => (
              <OrderLineRow
                key={line.id}
                line={line}
                disabled={busy}
                onOpen={() => onLineOpen(line)}
                onIncrement={() => onLineIncrement(line)}
                onDecrement={() => onLineDecrement(line)}
              />
            ))
          ) : (
            <EmptyState
              title="No items yet"
              description={
                isDelivery && !customer
                  ? 'Select a customer first, then tap menu items.'
                  : mode === 'DINE_IN' && !tableName
                    ? 'Choose a table to start.'
                    : 'Tap menu items to add them.'
              }
            />
          )}
        </div>
      </ScrollArea>

      <div className="space-y-3 border-t p-4">
        <OrderTotals order={order} showPayments />
        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" className="h-11" onClick={onSendKot} disabled={busy || !order?.hasUnsentItems}>
            <ChefHatIcon className="size-4" /> Send KOT
          </Button>
          <Button variant="outline" className="h-11" onClick={onPreBill} disabled={busy || !lines.length}>
            <ReceiptTextIcon className="size-4" /> Pre-bill
          </Button>
          <Button variant="outline" className="h-11 text-destructive" onClick={onCancel} disabled={busy || !order}>
            <XCircleIcon className="size-4" /> Cancel
          </Button>
          <Button className="h-11 text-base" onClick={onPay} disabled={busy || !lines.length}>
            <CreditCardIcon className="size-4" /> Pay
          </Button>
        </div>
      </div>
    </aside>
  )
}
