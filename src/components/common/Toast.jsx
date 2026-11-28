import { useDashboard } from '../../store/DashboardContext'
import './Modal.css'

export default function Toast() {
  const { toast } = useDashboard()
  if (!toast) return null
  return (
    <div className="toast" role="status" key={toast.id}>
      {toast.message}
    </div>
  )
}
