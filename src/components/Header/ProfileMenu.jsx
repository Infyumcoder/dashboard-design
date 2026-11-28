import { useEffect, useRef, useState } from 'react'
import { SettingsIcon, HelpIcon, LogoutIcon } from '../Icons'
import { useDashboard } from '../../store/DashboardContext'
import { initialsOf } from '../../utils/format'

// Avatar button in the header that opens Settings / Help / Logout.
export default function ProfileMenu({ onNavigate, onLogout }) {
  const { state } = useDashboard()
  const { profile } = state
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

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

  const choose = (action) => {
    setOpen(false)
    action()
  }

  const avatar = (cls) => (
    <div className={`avatar ${cls}`} style={{ background: profile.avatarColor }}>
      {initialsOf(profile.name)}
    </div>
  )

  return (
    <div className="dropdown profile-menu" ref={ref}>
      <button
        type="button"
        className={`profile ${open ? 'open' : ''}`}
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Open profile menu"
      >
        {avatar('avatar-lg')}
        <div className="profile-info">
          <strong>{profile.name}</strong>
          <span>{profile.email}</span>
        </div>
        <svg className="profile-caret" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div className="dropdown-panel profile-panel" role="menu">
          <div className="profile-panel-head">
            {avatar('avatar-lg')}
            <div>
              <strong>{profile.name}</strong>
              <span>{profile.role || profile.email}</span>
            </div>
          </div>
          <button type="button" role="menuitem" className="menu-item" onClick={() => choose(() => onNavigate('Settings'))}>
            <SettingsIcon size={18} /> Settings
          </button>
          <button type="button" role="menuitem" className="menu-item" onClick={() => choose(() => onNavigate('Help'))}>
            <HelpIcon size={18} /> Help
          </button>
          <hr />
          <button type="button" role="menuitem" className="menu-item danger" onClick={() => choose(onLogout)}>
            <LogoutIcon size={18} /> Logout
          </button>
        </div>
      )}
    </div>
  )
}
