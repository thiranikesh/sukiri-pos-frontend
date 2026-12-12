import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

/**
 * Delivery address and fee. Keeps its own draft while typing and reports on blur.
 * The parent resets it by changing `key`.
 */
export default function DeliveryDetails({ address, fee, onCommit, disabled }) {
  const [draftAddress, setDraftAddress] = useState(address ?? '')
  const [draftFee, setDraftFee] = useState(fee === undefined || fee === null ? '' : String(fee))

  const commit = () => {
    const feeValue = draftFee === '' ? undefined : Number(draftFee)
    if (draftAddress.trim() === (address ?? '') && feeValue === (fee === undefined ? undefined : Number(fee))) return
    onCommit({ deliveryAddress: draftAddress.trim(), deliveryFee: feeValue })
  }

  return (
    <div className="grid grid-cols-[1fr_110px] gap-2">
      <div className="space-y-1">
        <Label htmlFor="delivery-address" className="text-xs">Delivery address</Label>
        <Textarea
          id="delivery-address"
          rows={2}
          value={draftAddress}
          disabled={disabled}
          onChange={(e) => setDraftAddress(e.target.value)}
          onBlur={commit}
          placeholder="Required"
          className="min-h-0 resize-none text-sm"
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="delivery-fee" className="text-xs">Fee (Rs.)</Label>
        <Input
          id="delivery-fee"
          type="number"
          min="0"
          step="0.01"
          value={draftFee}
          disabled={disabled}
          onChange={(e) => setDraftFee(e.target.value)}
          onBlur={commit}
          className="tabular-nums"
        />
      </div>
    </div>
  )
}
