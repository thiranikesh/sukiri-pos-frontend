import { Outlet } from 'react-router-dom'
import '@/print.css'

/** Bare layout for /print/* routes: no sidebar or top bar, white background. */
export default function PrintLayout() {
  return (
    <div className="min-h-screen bg-white">
      <Outlet />
    </div>
  )
}
