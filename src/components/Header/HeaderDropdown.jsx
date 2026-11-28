import { useEffect, useRef, useState } from 'react'

// Icon button that opens a small panel (notifications / messages).
export default function HeaderDropdown({ icon, label, items, onMarkRead }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const unread = items.filter((i) => !i.read).length

  useEffect(() => {
    if (!open) return undefined
    const onDown = (e) => !ref.current?.contains(e.target) && setOpen(false)
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="dropdown" ref={ref}>
      <button
        type="button"
        className="icon-btn"
        aria-label={`${label}${unread ? ` (${unread} unread)` : ''}`}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        {icon}
        {unread > 0 && <span className="unread-dot">{unread}</span>}
      </button>

      {open && (
        <div className="dropdown-panel">
          <div className="dropdown-head">
            <strong>{label}</strong>
            {unread > 0 && (
              <button type="button" className="link-btn" onClick={onMarkRead}>
                Mark all as read
              </button>
            )}
          </div>
          <ul>
            {items.map((item) => (
              <li key={item.id} className={item.read ? '' : 'unread'}>
                <p>{item.text}</p>
                <span>{item.time}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
