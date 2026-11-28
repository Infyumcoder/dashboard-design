import { useState } from 'react'
import { useDashboard } from '../../../store/DashboardContext'
import Toggle from './Toggle'

const EMPTY = { current: '', next: '', confirm: '' }

const STRENGTH = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong']

function strengthOf(pw) {
  if (!pw) return 0
  let score = 0
  if (pw.length >= 8) score++
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++
  if (/\d/.test(pw)) score++
  if (/[^A-Za-z0-9]/.test(pw)) score++
  return score
}

const initialSessions = [
  { id: 's1', device: 'Chrome on Windows', place: 'This device', time: 'Active now', current: true },
  { id: 's2', device: 'Safari on iPhone', place: 'Ahmedabad, India', time: '2 hours ago' },
  { id: 's3', device: 'Edge on Windows', place: 'Mumbai, India', time: '3 days ago' },
]

export default function SecuritySection() {
  const { state, dispatch, notify } = useDashboard()
  const [pw, setPw] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [sessions, setSessions] = useState(initialSessions)
  const strength = strengthOf(pw.next)

  const set = (key) => (e) => {
    setPw((p) => ({ ...p, [key]: e.target.value }))
    setErrors((er) => ({ ...er, [key]: undefined }))
  }

  const changePassword = (e) => {
    e.preventDefault()
    const next = {}
    if (!pw.current) next.current = 'Enter your current password.'
    if (pw.next.length < 8) next.next = 'Use at least 8 characters.'
    else if (pw.next === pw.current) next.next = 'New password must be different from the current one.'
    if (pw.confirm !== pw.next) next.confirm = "Passwords don't match."
    setErrors(next)
    if (Object.keys(next).length) return
    setPw(EMPTY)
    notify('Password updated')
  }

  const signOut = (id) => {
    setSessions((list) => list.filter((s) => s.id !== id))
    notify('Signed out of that device')
  }

  const others = sessions.filter((s) => !s.current)

  return (
    <div className="settings-section">
      <div className="section-head">
        <h2>Security</h2>
        <p>Keep your account safe with a strong password and two-step verification.</p>
      </div>

      <form className="sub-card" onSubmit={changePassword} noValidate>
        <h3>Change password</h3>
        <div className="form-grid">
          <label className="field field-wide">
            Current password
            <input type="password" value={pw.current} onChange={set('current')} autoComplete="current-password" />
            {errors.current && <span className="field-error">{errors.current}</span>}
          </label>
          <label className="field">
            New password
            <input type="password" value={pw.next} onChange={set('next')} autoComplete="new-password" />
            {pw.next && (
              <span className={`strength s${strength}`}>
                <span className="strength-bar">
                  {[1, 2, 3, 4].map((i) => (
                    <i key={i} className={i <= strength ? 'on' : ''} />
                  ))}
                </span>
                {STRENGTH[strength]}
              </span>
            )}
            {errors.next && <span className="field-error">{errors.next}</span>}
          </label>
          <label className="field">
            Confirm new password
            <input type="password" value={pw.confirm} onChange={set('confirm')} autoComplete="new-password" />
            {errors.confirm && <span className="field-error">{errors.confirm}</span>}
          </label>
        </div>
        <p className="field-hint">Use 8+ characters with a mix of upper and lower case letters, numbers and symbols.</p>
        <div className="section-actions">
          <button type="submit" className="btn btn-primary">
            Update password
          </button>
        </div>
      </form>

      <div className="sub-card">
        <Toggle
          id="two-factor"
          title="Two-step verification"
          description="Ask for a code from your phone when you sign in on a new device."
          checked={state.settings.security.twoFactor}
          onChange={(on) => {
            dispatch({ type: 'updateSettings', section: 'security', values: { twoFactor: on } })
            notify(on ? 'Two-step verification turned on' : 'Two-step verification turned off')
          }}
        />
      </div>

      <div className="sub-card">
        <div className="sub-card-head">
          <h3>Where you're signed in</h3>
          {others.length > 0 && (
            <button
              type="button"
              className="link-btn"
              onClick={() => {
                setSessions((list) => list.filter((s) => s.current))
                notify('Signed out of all other devices')
              }}
            >
              Sign out of all other devices
            </button>
          )}
        </div>
        <ul className="session-list">
          {sessions.map((s) => (
            <li key={s.id}>
              <div>
                <strong>{s.device}</strong>
                <span>
                  {s.place} · {s.time}
                </span>
              </div>
              {s.current ? (
                <span className="tag">Current</span>
              ) : (
                <button type="button" className="btn btn-outline btn-sm" onClick={() => signOut(s.id)}>
                  Sign out
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
