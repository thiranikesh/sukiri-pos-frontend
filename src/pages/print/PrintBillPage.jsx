import { useCallback } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { PrinterIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import ErrorState from '@/components/common/ErrorState'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import BillReceipt from '@/components/print/BillReceipt'
import { orderApi } from '@/api/orderApi'
import { useApi } from '@/hooks/useApi'
import { useAutoPrint } from '@/hooks/useAutoPrint'

export default function PrintBillPage() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const variant = params.get('variant') || undefined
  const fetcher = useCallback(() => orderApi.getBill(id), [id])
  const { data: bill, loading, error, reload } = useApi(fetcher)
  useAutoPrint(Boolean(bill))

  if (loading && !bill) return <LoadingSpinner />
  if (error) return <ErrorState error={error} onRetry={reload} />
  if (!bill) return null

  return (
    <div className="py-4">
      <div className="no-print mb-4 flex justify-center">
        <Button onClick={() => window.print()}>
          <PrinterIcon className="size-4" /> Print
        </Button>
      </div>
      <BillReceipt bill={bill} variant={variant} />
    </div>
  )
}
