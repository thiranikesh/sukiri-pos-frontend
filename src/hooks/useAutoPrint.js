import { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { notifyPrintDone } from '@/lib/print'

/** On print pages opened with ?autoprint=1: print once the content is ready, then tell the opener. */
export function useAutoPrint(ready) {
  const [params] = useSearchParams()
  const auto = params.get('autoprint') === '1'
  useEffect(() => {
    if (!ready || !auto) return
    const t = setTimeout(() => {
      window.print()
      notifyPrintDone()
    }, 150)
    return () => clearTimeout(t)
  }, [ready, auto])
}
