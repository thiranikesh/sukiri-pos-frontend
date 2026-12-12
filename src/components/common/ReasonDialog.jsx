import { useState } from 'react'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import ConfirmDialog from '@/components/common/ConfirmDialog'

/** ConfirmDialog with a required reason (cancel order, void order, reduce a sent line). */
export default function ReasonDialog({ open, onOpenChange, onConfirm, reasonLabel = 'Reason', ...props }) {
  const [reason, setReason] = useState('')
  const trimmed = reason.trim()

  const handleOpenChange = (o) => {
    if (!o) setReason('')
    onOpenChange(o)
  }

  return (
    <ConfirmDialog
      {...props}
      open={open}
      onOpenChange={handleOpenChange}
      confirmDisabled={trimmed.length < 3}
      onConfirm={async () => {
        await onConfirm(trimmed)
        setReason('')
      }}
    >
      <div className="space-y-2">
        <Label htmlFor="reason">{reasonLabel} (required)</Label>
        <Textarea
          id="reason"
          value={reason}
          maxLength={255}
          onChange={(e) => setReason(e.target.value)}
          placeholder="At least 3 characters"
          autoFocus
        />
      </div>
    </ConfirmDialog>
  )
}
