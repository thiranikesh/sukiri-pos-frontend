import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { TriangleAlertIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ingredientApi } from '@/api/ingredientApi'
import { useApi } from '@/hooks/useApi'
import { STOCK_CHANGED } from '@/lib/events'

const REFRESH_MS = 5 * 60 * 1000
const fetchCount = () => ingredientApi.lowStockCount()

/** Admin top-bar badge with the number of low-stock ingredients (spec STK-08). Hidden when 0. */
export default function LowStockBadge() {
  const { data: count, reload } = useApi(fetchCount, { initialData: 0 })

  useEffect(() => {
    window.addEventListener(STOCK_CHANGED, reload)
    const timer = setInterval(reload, REFRESH_MS)
    return () => {
      window.removeEventListener(STOCK_CHANGED, reload)
      clearInterval(timer)
    }
  }, [reload])

  if (!count) return null
  return (
    <Button variant="outline" size="sm" asChild className="border-warning bg-warning/15 hover:bg-warning/25">
      <Link to="/reports/low-stock" title="Ingredients at or below their reorder level">
        <TriangleAlertIcon className="size-4" />
        {count} low stock
      </Link>
    </Button>
  )
}
