import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import ReasonDialog from '@/components/common/ReasonDialog'
import SearchInput from '@/components/common/SearchInput'
import { categoryApi } from '@/api/categoryApi'
import { itemApi } from '@/api/itemApi'
import { orderApi } from '@/api/orderApi'
import { useApi } from '@/hooks/useApi'
import { useAuth } from '@/hooks/useAuth'
import { useSettings } from '@/hooks/useSettings'
import { notifyError } from '@/lib/apiErrors'
import { formatMoney } from '@/lib/formatters'
import { printBill, printKot } from '@/lib/print'
import CategoryTabs from '@/pages/pos/components/CategoryTabs'
import ItemGrid from '@/pages/pos/components/ItemGrid'
import LineEditorDialog from '@/pages/pos/components/LineEditorDialog'
import OpenOrdersStrip from '@/pages/pos/components/OpenOrdersStrip'
import OrderPanel from '@/pages/pos/components/OrderPanel'
import OrderTypeSelector from '@/pages/pos/components/OrderTypeSelector'
import PaymentDialog from '@/pages/pos/components/PaymentDialog'
import TableGrid from '@/pages/pos/components/TableGrid'

/** What the cashier has chosen before the order exists on the server. */
const EMPTY_DRAFT = { table: null, customer: null, deliveryAddress: '', deliveryFee: undefined }

const fetchCategories = () => categoryApi.list()
const fetchMenu = () => itemApi.list({ active: true })

/** Line fields the API needs on every update, so a change to one field keeps the others. */
const lineFields = (line) => ({
  quantity: line.quantity,
  note: line.note,
  discountType: line.discountType,
  discountValue: line.discountType === 'NONE' ? null : line.discountValue,
  discountReason: line.discountReason,
})

/**
 * The POS screen (spec §8.2). The server is the source of truth: every change calls the API
 * and the returned order replaces the one on screen. A new order is created with the first item.
 */
export default function PosPage() {
  const { orderId } = useParams()
  const navigate = useNavigate()
  const { isAdmin } = useAuth()
  const { settings } = useSettings()

  const [mode, setMode] = useState('DINE_IN')
  const [loaded, setLoaded] = useState(null)
  const loadedRef = useRef(null)
  const [draft, setDraft] = useState(EMPTY_DRAFT)
  const [busy, setBusy] = useState(false)
  const [category, setCategory] = useState('all')
  const [search, setSearch] = useState('')
  const [stripKey, setStripKey] = useState(0)
  const [editLine, setEditLine] = useState(null)
  const [payOpen, setPayOpen] = useState(false)
  const [cancelOpen, setCancelOpen] = useState(false)

  const categories = useApi(fetchCategories, { initialData: [] })
  const menu = useApi(fetchMenu, { initialData: [] })

  const order = orderId && loaded?.id === Number(orderId) ? loaded : null
  const activeMode = order ? order.orderType : mode
  const showTables = activeMode === 'DINE_IN' && !order && !draft.table && !orderId

  const applyOrder = useCallback((o) => {
    loadedRef.current = o
    setLoaded(o)
  }, [])

  // Load the order in the URL (resuming a table or an open takeaway/delivery order).
  useEffect(() => {
    if (!orderId || loadedRef.current?.id === Number(orderId)) return
    let ignore = false
    orderApi
      .get(orderId)
      .then((o) => {
        if (ignore) return
        if (o.status !== 'OPEN') {
          toast.info(`Order ${o.billNo} is ${o.status.toLowerCase()}`)
          navigate(`/orders/${o.id}`, { replace: true })
          return
        }
        applyOrder(o)
      })
      .catch((error) => {
        if (ignore) return
        notifyError(error)
        navigate('/pos', { replace: true })
      })
    return () => {
      ignore = true
    }
  }, [orderId, navigate, applyOrder])

  const visibleItems = useMemo(() => {
    const q = search.trim().toLowerCase()
    return menu.data.filter(
      (i) =>
        (category === 'all' || String(i.categoryId) === category) &&
        (!q || i.name.toLowerCase().includes(q) || i.code.toLowerCase().includes(q)),
    )
  }, [menu.data, category, search])

  /** Runs an API call with the busy flag; errors are shown as toasts and rethrown. */
  const withBusy = async (fn, { toastErrors = true } = {}) => {
    setBusy(true)
    try {
      return await fn()
    } catch (error) {
      if (toastErrors) notifyError(error)
      throw error
    } finally {
      setBusy(false)
    }
  }

  const startNew = (nextMode = activeMode) => {
    applyOrder(null)
    setDraft(EMPTY_DRAFT)
    setMode(nextMode)
    setStripKey((k) => k + 1)
    navigate('/pos')
  }

  const changeMode = (m) => {
    setMode(m)
    setDraft(EMPTY_DRAFT)
  }

  // ------------------------------------------------------------ items & lines

  const addItem = async (item) => {
    if (busy) return
    if (!order && activeMode === 'DELIVERY' && !draft.customer) {
      toast.error('Select the delivery customer first')
      return
    }
    if (!order && activeMode === 'DINE_IN' && !draft.table) {
      toast.error('Choose a table first')
      return
    }
    try {
      const updated = await withBusy(() =>
        order
          ? orderApi.addLine(order.id, { itemId: item.id, quantity: 1 })
          : orderApi.create({
              orderType: activeMode,
              tableId: draft.table?.id,
              customerId: draft.customer?.id,
              deliveryAddress: draft.deliveryAddress || undefined,
              deliveryFee: draft.deliveryFee,
              lines: [{ itemId: item.id, quantity: 1 }],
            }),
      )
      applyOrder(updated)
      if (!order) {
        setDraft(EMPTY_DRAFT)
        setStripKey((k) => k + 1)
        navigate(`/pos/orders/${updated.id}`, { replace: true })
      }
    } catch {
      // already shown
    }
  }

  const incrementLine = (line) =>
    withBusy(() => orderApi.updateLine(order.id, line.id, { ...lineFields(line), quantity: line.quantity + 1 }))
      .then(applyOrder)
      .catch(() => {})

  const decrementLine = (line) => {
    // Reducing below what the kitchen already has needs a reason: use the editor.
    if (line.quantity - 1 < line.kotSentQty) {
      setEditLine(line)
      return
    }
    const call =
      line.quantity <= 1
        ? () => orderApi.removeLine(order.id, line.id)
        : () => orderApi.updateLine(order.id, line.id, { ...lineFields(line), quantity: line.quantity - 1 })
    withBusy(call).then(applyOrder).catch(() => {})
  }

  const saveLine = async (payload) => {
    applyOrder(await withBusy(() => orderApi.updateLine(order.id, editLine.id, payload), { toastErrors: false }))
  }

  const removeLine = async (reason) => {
    applyOrder(await withBusy(() => orderApi.removeLine(order.id, editLine.id, reason), { toastErrors: false }))
  }

  // ------------------------------------------------------------ customer & delivery

  const changeCustomer = (customer) => {
    if (!order) {
      setDraft((d) => ({
        ...d,
        customer,
        deliveryAddress: customer?.address || (customer ? d.deliveryAddress : ''),
      }))
      return
    }
    withBusy(() =>
      orderApi.update(order.id, {
        customerId: customer?.id ?? null,
        deliveryAddress: activeMode === 'DELIVERY' ? customer?.address || order.deliveryAddress : undefined,
        deliveryFee: activeMode === 'DELIVERY' ? order.deliveryFee : undefined,
      }),
    )
      .then(applyOrder)
      .catch(() => {})
  }

  const changeDelivery = ({ deliveryAddress, deliveryFee }) => {
    if (!order) {
      setDraft((d) => ({ ...d, deliveryAddress, deliveryFee }))
      return
    }
    withBusy(() => orderApi.update(order.id, { customerId: order.customerId, deliveryAddress, deliveryFee }))
      .then(applyOrder)
      .catch(() => {})
  }

  // ------------------------------------------------------------ actions

  const sendKot = () =>
    withBusy(() => orderApi.sendToKitchen(order.id))
      .then((kot) => {
        applyOrder(kot.order)
        printKot(kot)
        toast.success(`KOT #${kot.kotNumber} sent to the kitchen`)
      })
      .catch(() => {})

  const cancelOrder = async (reason) => {
    try {
      await orderApi.cancel(order.id, reason)
      toast.success(`Order ${order.billNo} cancelled`)
      startNew()
    } catch (error) {
      notifyError(error)
      throw error
    }
  }

  const onPaid = (paid) => {
    if (paid.status === 'PAID') {
      const change = paid.payments.reduce((s, p) => s + Number(p.changeGiven || 0), 0)
      printBill(paid.id)
      toast.success(`Order ${paid.billNo} paid${change > 0 ? ` · Change ${formatMoney(change)}` : ''}`)
      startNew()
    } else {
      applyOrder(paid)
    }
  }

  const openPayment = () => {
    if (order?.hasUnsentItems) toast.info('Some items have not been sent to the kitchen yet')
    if (order) setPayOpen(true)
  }

  return (
    <div className="grid h-full min-h-0 grid-cols-[minmax(0,1fr)_400px]">
      <section className="flex min-h-0 flex-col gap-4 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <OrderTypeSelector value={activeMode} onChange={changeMode} disabled={Boolean(order) || busy} />
          {!showTables && <SearchInput value={search} onChange={setSearch} placeholder="Search menu…" />}
        </div>

        {activeMode !== 'DINE_IN' && (
          <OpenOrdersStrip
            key={`${activeMode}-${stripKey}`}
            type={activeMode}
            currentOrderId={order?.id}
            onSelect={(id) => navigate(`/pos/orders/${id}`)}
          />
        )}

        {showTables ? (
          <div className="min-h-0 flex-1 overflow-y-auto">
            <TableGrid
              onSelectFree={(table) => setDraft({ ...EMPTY_DRAFT, table })}
              onSelectOccupied={(table) => navigate(`/pos/orders/${table.openOrderId}`)}
            />
          </div>
        ) : (
          <>
            <CategoryTabs categories={categories.data} value={category} onChange={setCategory} />
            <div className="min-h-0 flex-1 overflow-y-auto pr-1">
              <ItemGrid items={visibleItems} onAdd={addItem} disabled={busy} />
            </div>
          </>
        )}
      </section>

      <OrderPanel
        mode={activeMode}
        order={order}
        draft={{ ...draft, deliveryFee: draft.deliveryFee ?? settings?.defaultDeliveryFee }}
        busy={busy}
        onCustomerChange={changeCustomer}
        onDeliveryChange={changeDelivery}
        onLineOpen={setEditLine}
        onLineIncrement={incrementLine}
        onLineDecrement={decrementLine}
        onSendKot={sendKot}
        onPreBill={() => order && printBill(order.id, 'prebill')}
        onCancel={() => setCancelOpen(true)}
        onPay={openPayment}
        onNewOrder={() => startNew()}
        onBackToTables={() => startNew('DINE_IN')}
      />

      <LineEditorDialog
        open={Boolean(editLine)}
        onOpenChange={(open) => !open && setEditLine(null)}
        line={editLine && order?.lines.find((l) => l.id === editLine.id)}
        onSave={saveLine}
        onRemove={removeLine}
      />
      <PaymentDialog open={payOpen} onOpenChange={setPayOpen} order={order} onPaid={onPaid} />
      <ReasonDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        title={`Cancel order ${order?.billNo ?? ''}?`}
        description={
          order?.kotCount > 0 && !isAdmin
            ? 'This order was sent to the kitchen, so only an admin can cancel it.'
            : 'The order will be kept for audit but excluded from sales.'
        }
        confirmLabel="Cancel order"
        destructive
        onConfirm={cancelOrder}
      />
    </div>
  )
}
