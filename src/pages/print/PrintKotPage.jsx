import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { PrinterIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import EmptyState from '@/components/common/EmptyState'
import KotTicket from '@/components/print/KotTicket'
import { useAutoPrint } from '@/hooks/useAutoPrint'
import { STORAGE_KEYS } from '@/lib/constants'

function readKot(key) {
  try {
    return JSON.parse(localStorage.getItem(`${STORAGE_KEYS.KOT_PREFIX}${key}`))
  } catch {
    return null
  }
}

export default function PrintKotPage() {
  const { key } = useParams()
  const [kot] = useState(() => readKot(key))
  useAutoPrint(Boolean(kot))

  if (!kot) return <EmptyState title="Kitchen ticket not found" description="KOTs can only be printed from the POS screen." />

  return (
    <div className="py-4">
      <div className="no-print mb-4 flex justify-center">
        <Button onClick={() => window.print()}>
          <PrinterIcon className="size-4" /> Print
        </Button>
      </div>
      <KotTicket kot={kot} />
    </div>
  )
}
