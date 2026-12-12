import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import EmptyState from '@/components/common/EmptyState'

/** Order history for a customer. Filled in when orders are implemented. */
export default function CustomerOrderHistory() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Order history</CardTitle>
      </CardHeader>
      <CardContent>
        <EmptyState title="No orders yet" />
      </CardContent>
    </Card>
  )
}
