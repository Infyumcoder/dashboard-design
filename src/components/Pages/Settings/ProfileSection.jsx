import { useState } from 'react'
import { useDashboard } from '../../../store/DashboardContext'
import { initialsOf, isValidEmail } from '../../../utils/format'

const AVATAR_COLORS = ['#f4c7c3', '#c8ef9a', '#c3c9f5', '#f9dcaa', '#b5e3e0', '#f3c4ec']
const FIELDS = ['name', 'email', 'phone', 'role', 'location', 'bio', 'avatarColor']
const BIO_MAX = 200

export default function ProfileSection() {
  const { state, dispatch, notify } = useDashboard()
  const [form, setForm] = useState(state.profile)
  const [errors, setErrors] = useState({})

  const dirty = FIELDS.some((k) => (form[k] ?? '') !== (state.profile[k] ?? ''))
  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }))
    setErrors((er) => ({ ...er, [key]: undefined }))
  }

  const submit = (e) => {
    e.preventDefault()
    const next = {}
    if (!form.name.trim()) next.name = 'Please enter your name.'
    if (!isValidEmail(form.email)) next.email = 'Please enter a valid email address.'
    if (form.phone && !/^[+\d][\d\s()-]{6,}$/.test(form.phone.trim())) next.phone = 'Please enter a valid phone number.'
    setErrors(next)
    if (Object.keys(next).length) return

    const values = Object.fromEntries(FIELDS.map((k) => [k, typeof form[k] === 'string' ? form[k].trim() : form[k]]))
    dispatch({ type: 'updateProfile', values })
    setForm(values)
    notify('Profile saved')
  }

  return (
    <form className="settings-section" onSubmit={submit} noValidate>
      <div className="section-head">
        <h2>My Profile</h2>
        <p>This is how your name and photo appear to your team.</p>
      </div>

      <div className="profile-hero">
        <div className="avatar avatar-xl" style={{ background: form.avatarColor }}>
          {initialsOf(form.name)}
        </div>
        <div>
          <strong>{form.name || 'Your name'}</strong>
          <span>{form.role || 'Add your job title'}</span>
          <div className="swatches" role="radiogroup" aria-label="Avatar colour">
            {AVATAR_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={form.avatarColor === c}
                aria-label={`Avatar colour ${c}`}
                className={`swatch ${form.avatarColor === c ? 'on' : ''}`}
                style={{ background: c }}
                onClick={() => setForm((f) => ({ ...f, avatarColor: c }))}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="form-grid">
        <label className="field">
          Full name *
          <input value={form.name} onChange={set('name')} maxLength={40} autoComplete="name" />
          {errors.name && <span className="field-error">{errors.name}</span>}
        </label>
        <label className="field">
          Email address *
          <input type="email" value={form.email} onChange={set('email')} maxLength={60} autoComplete="email" />
          {errors.email && <span className="field-error">{errors.email}</span>}
        </label>
        <label className="field">
          Phone number
          <input type="tel" value={form.phone} onChange={set('phone')} placeholder="+91 98765 43210" maxLength={20} autoComplete="tel" />
          {errors.phone && <span className="field-error">{errors.phone}</span>}
        </label>
        <label className="field">
          Job title
          <input value={form.role} onChange={set('role')} placeholder="e.g. Product Designer" maxLength={40} />
        </label>
        <label className="field">
          Location
          <input value={form.location} onChange={set('location')} placeholder="e.g. Ahmedabad, India" maxLength={40} />
        </label>
        <label className="field field-wide">
          Bio
          <textarea
            value={form.bio}
            onChange={set('bio')}
            rows={3}
            maxLength={BIO_MAX}
            placeholder="A few words about you and what you work on"
          />
          <span className="field-hint">
            {form.bio.length}/{BIO_MAX}
          </span>
        </label>
      </div>

      <div className="section-actions">
        <button
          type="button"
          className="btn btn-outline"
          disabled={!dirty}
          onClick={() => {
            setForm(state.profile)
            setErrors({})
          }}
        >
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={!dirty}>
          Save changes
        </button>
      </div>
    </form>
  )
}
