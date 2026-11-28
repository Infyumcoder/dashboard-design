import { useEffect, useState } from 'react'
import { useDashboard } from '../../../store/DashboardContext'
import { DATE_FORMATS, formatDate } from '../../../utils/format'
import { SunIcon, MoonIcon, MonitorIcon } from '../../Icons'

const THEMES = [
  { value: 'light', label: 'Light', icon: SunIcon },
  { value: 'dark', label: 'Dark', icon: MoonIcon },
  { value: 'system', label: 'System', icon: MonitorIcon },
]

const COMMON_ZONES = [
  'Asia/Kolkata',
  'Asia/Dubai',
  'Asia/Singapore',
  'Asia/Tokyo',
  'Europe/London',
  'Europe/Berlin',
  'America/New_York',
  'America/Chicago',
  'America/Los_Angeles',
  'Australia/Sydney',
  'UTC',
]

const timeIn = (zone, date) => {
  try {
    return date.toLocaleTimeString('en-US', { timeZone: zone, hour: 'numeric', minute: '2-digit' })
  } catch {
    return '—'
  }
}

export default function PreferencesSection() {
  const { state, dispatch, notify } = useDashboard()
  const prefs = state.settings.preferences
  const [now, setNow] = useState(() => new Date())

  // keep the "current time" preview fresh
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30000)
    return () => clearInterval(id)
  }, [])

  const zones = COMMON_ZONES.includes(prefs.timezone) ? COMMON_ZONES : [prefs.timezone, ...COMMON_ZONES]
  const sampleDate = now.toISOString().slice(0, 10)

  const update = (values, message) => {
    dispatch({ type: 'updateSettings', section: 'preferences', values })
    notify(message)
  }

  return (
    <div className="settings-section">
      <div className="section-head">
        <h2>Preferences</h2>
        <p>Make the dashboard work the way you do. Changes are saved automatically.</p>
      </div>

      <div className="sub-card">
        <div>
          <h3>Appearance</h3>
          <p>Choose light or dark, or follow your device setting.</p>
        </div>
        <div className="theme-options" role="radiogroup" aria-label="Theme">
          {THEMES.map((t) => {
            const Icon = t.icon
            const on = (prefs.theme ?? 'light') === t.value
            return (
              <button
                key={t.value}
                type="button"
                role="radio"
                aria-checked={on}
                className={`theme-option ${t.value} ${on ? 'on' : ''}`}
                onClick={() => update({ theme: t.value }, `${t.label} theme on`)}
              >
                <span className="theme-preview" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                <span className="theme-label">
                  <Icon size={16} /> {t.label}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="sub-card">
        <div className="form-grid">
          <label className="field">
            Time zone
            <select value={prefs.timezone} onChange={(e) => update({ timezone: e.target.value }, 'Time zone updated')}>
              {zones.map((z) => (
                <option key={z} value={z}>
                  {z.replace(/_/g, ' ')}
                </option>
              ))}
            </select>
            <span className="field-hint">Current time there: {timeIn(prefs.timezone, now)}</span>
          </label>

          <label className="field">
            Date format
            <select value={prefs.dateFormat} onChange={(e) => update({ dateFormat: e.target.value }, 'Date format updated')}>
              {DATE_FORMATS.map((f) => (
                <option key={f} value={f}>
                  {formatDate(sampleDate, f)}
                </option>
              ))}
            </select>
            <span className="field-hint">Used for project due dates.</span>
          </label>

          <label className="field">
            Default status for new projects
            <select
              value={prefs.defaultStatus}
              onChange={(e) => update({ defaultStatus: e.target.value }, 'Default status updated')}
            >
              <option value="pending">Pending</option>
              <option value="running">Running</option>
              <option value="ended">Ended</option>
            </select>
            <span className="field-hint">Pre-selected in the Add Project form.</span>
          </label>
        </div>
      </div>
    </div>
  )
}
