import { useEffect, useRef } from 'react'
import { SearchIcon, MailIcon, BellIcon, MenuIcon, CloseIcon } from '../Icons'
import { useDashboard } from '../../store/DashboardContext'
import HeaderDropdown from './HeaderDropdown'
import { initialsOf } from '../../utils/format'
import './Header.css'

export default function Header({ onMenuClick, onProfileClick }) {
  const { state, dispatch } = useDashboard()
  const inputRef = useRef(null)

  // ⌘F / Ctrl+F focuses the search box (as shown in the design)
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'f') {
        e.preventDefault()
        inputRef.current?.focus()
        inputRef.current?.select()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  const setQuery = (query) => dispatch({ type: 'setQuery', query })

  return (
    <header className="header">
      <button type="button" className="icon-btn menu-btn" onClick={onMenuClick} aria-label="Open menu">
        <MenuIcon />
      </button>

      <label className="search">
        <SearchIcon size={18} />
        <input
          ref={inputRef}
          type="search"
          placeholder="Search task"
          value={state.query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Escape' && setQuery('')}
        />
        {state.query ? (
          <button type="button" className="search-clear" onClick={() => setQuery('')} aria-label="Clear search">
            <CloseIcon size={14} />
          </button>
        ) : (
          <kbd>⌘ F</kbd>
        )}
      </label>

      <div className="header-actions">
        <HeaderDropdown
          icon={<MailIcon />}
          label="Messages"
          items={state.messages}
          onMarkRead={() => dispatch({ type: 'markRead', kind: 'messages' })}
        />
        <HeaderDropdown
          icon={<BellIcon />}
          label="Notifications"
          items={state.notifications}
          onMarkRead={() => dispatch({ type: 'markRead', kind: 'notifications' })}
        />

        <button type="button" className="profile" onClick={onProfileClick} aria-label="Open my profile settings">
          <div className="avatar avatar-lg" style={{ background: state.profile.avatarColor }}>
            {initialsOf(state.profile.name)}
          </div>
          <div className="profile-info">
            <strong>{state.profile.name}</strong>
            <span>{state.profile.email}</span>
          </div>
        </button>
      </div>
    </header>
  )
}
