import { useState } from 'react'
import { DownloadIcon, PrinterIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { reportApi } from '@/api/reportApi'
import { notifyError } from '@/lib/apiErrors'
import { toIsoDate } from '@/lib/formatters'
import { cn } from '@/lib/utils'

const PERIODS = [
  { value: 'DAILY', label: 'Daily' },
  { value: 'WEEKLY', label: 'Last 7 days' },
  { value: 'MONTHLY', label: 'Last 30 days' },
  { value: 'CUSTOM', label: 'Custom' },
]

/**
 * One row of filters above a report: period tabs and dates (when `period` is given), then
 * Export CSV and Print. On paper only the period text is shown.
 */
export default function ReportToolbar({ period, csvName, csvParams, rangeLabel }) {
  const [exporting, setExporting] = useState(false)

  const exportCsv = async () => {
    setExporting(true)
    try {
      await reportApi.downloadCsv(csvName, csvParams)
    } catch (error) {
      notifyError(error)
    } finally {
      setExporting(false)
    }
  }

  const v = period?.value
  const set = (patch) => period.setValue((p) => ({ ...p, ...patch }))
  const today = toIsoDate(new Date())

  return (
    <>
      <div className="flex flex-wrap items-end gap-3 print:hidden">
        {period && (
          <>
            <div className="grid grid-cols-4 gap-1 rounded-lg bg-muted p-1">
              {PERIODS.map((p) => (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => set({ period: p.value })}
                  className={cn(
                    'h-8 rounded-md px-3 text-sm font-medium whitespace-nowrap transition-colors',
                    v.period === p.value ? 'bg-background text-primary shadow-sm' : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {p.label}
                </button>
              ))}
            </div>
            {v.period === 'CUSTOM' ? (
              <>
                <div className="space-y-1.5">
                  <Label htmlFor="report-from" className="text-xs text-muted-foreground">
                    From
                  </Label>
                  <Input id="report-from" type="date" className="w-40" value={v.from} max={v.to} onChange={(e) => set({ from: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="report-to" className="text-xs text-muted-foreground">
                    To
                  </Label>
                  <Input id="report-to" type="date" className="w-40" value={v.to} min={v.from} max={today} onChange={(e) => set({ to: e.target.value })} />
                </div>
              </>
            ) : (
              <div className="space-y-1.5">
                <Label htmlFor="report-date" className="text-xs text-muted-foreground">
                  {v.period === 'DAILY' ? 'Date' : 'Ending on'}
                </Label>
                <Input id="report-date" type="date" className="w-40" value={v.date} max={today} onChange={(e) => set({ date: e.target.value })} />
              </div>
            )}
          </>
        )}
        <div className="ml-auto flex gap-2">
          <Button variant="outline" onClick={exportCsv} disabled={exporting}>
            <DownloadIcon className="size-4" /> {exporting ? 'Exporting…' : 'Export CSV'}
          </Button>
          <Button variant="outline" onClick={() => window.print()}>
            <PrinterIcon className="size-4" /> Print
          </Button>
        </div>
      </div>
      {rangeLabel && <p className="text-sm text-muted-foreground">{rangeLabel}</p>}
    </>
  )
}
