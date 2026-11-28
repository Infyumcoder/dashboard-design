import { useState } from 'react'
import ProfileSection from './ProfileSection'
import SecuritySection from './SecuritySection'
import NotificationsSection from './NotificationsSection'
import PreferencesSection from './PreferencesSection'
import DataSection from './DataSection'
import '../Pages.css'
import '../../common/Modal.css'

const TABS = [
  { key: 'profile', label: 'My Profile', Section: ProfileSection },
  { key: 'security', label: 'Security', Section: SecuritySection },
  { key: 'notifications', label: 'Notifications', Section: NotificationsSection },
  { key: 'preferences', label: 'Preferences', Section: PreferencesSection },
  { key: 'data', label: 'Data & Privacy', Section: DataSection },
]

export default function SettingsPage() {
  const [tab, setTab] = useState('profile')
  const { Section } = TABS.find((t) => t.key === tab)

  return (
    <div className="settings-layout">
      <nav className="settings-tabs" aria-label="Settings sections">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            className={tab === t.key ? 'on' : ''}
            aria-current={tab === t.key ? 'page' : undefined}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </nav>
      <div className="settings-body">
        <Section key={tab} />
      </div>
    </div>
  )
}
