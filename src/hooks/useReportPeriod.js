import { useMemo, useState } from 'react'
import { subDays } from 'date-fns'
import { toIsoDate } from '@/lib/formatters'

/**
 * Report period state (spec §4.10.1): DAILY / WEEKLY / MONTHLY end on `date` (rolling),
 * CUSTOM uses from/to. `params` is what the report API expects; it is stable between renders
 * so it can be a useCallback dependency.
 */
export function useReportPeriod(initialPeriod = 'DAILY') {
  const today = toIsoDate(new Date())
  const [value, setValue] = useState({
    period: initialPeriod,
    date: today,
    from: toIsoDate(subDays(new Date(), 6)),
    to: today,
  })

  const params = useMemo(
    () =>
      value.period === 'CUSTOM'
        ? { period: 'CUSTOM', from: value.from, to: value.to }
        : { period: value.period, date: value.date },
    [value],
  )

  return { value, setValue, params }
}
