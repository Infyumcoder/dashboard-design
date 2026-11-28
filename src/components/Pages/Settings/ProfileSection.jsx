import { useRef, useState } from 'react'
import { useDashboard } from '../../../store/DashboardContext'
import { isValidEmail } from '../../../utils/format'
import { imageFileToDataUrl } from '../../../utils/image'
import Avatar from '../../common/Avatar'

const AVATAR_COLORS = ['#f4c7c3', '#c8ef9a', '#c3c9f5', '#f9dcaa', '#b5e3e0', '#f3c4ec']
const FIELDS = ['name', 'email', 'phone', 'role', 'location', 'bio', 'avatarColor', 'photo']
const BIO_MAX = 200
const PHOTO_MAX = 5 * 1024 * 1024 // 5 MB before resizing

export default function ProfileSection() {
  const { state, dispatch, notify } = useDashboard()
  const [form, setForm] = useState(state.profile)
  const [errors, setErrors] = useState({})
  const fileRef = useRef(null)

  const pickPhoto = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setErrors((er) => ({ ...er, photo: undefined }))
    if (!/^image\/(png|jpe?g|webp|gif)$/.test(file.type)) {
      setErrors((er) => ({ ...er, photo: 'Please choose a JPG, PNG, WebP or GIF image.' }))
      return
    }
    if (file.size > PHOTO_MAX) {
      setErrors((er) => ({ ...er, photo: 'That image is larger than 5 MB.' }))
      return
    }
    try {
      const photo = await imageFileToDataUrl(file)
      setForm((f) => ({ ...f, photo }))
    } catch (err) {
      setErrors((er) => ({ ...er, photo: err.message }))
    }
  }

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
        <div className="avatar-edit">
          <Avatar name={form.name} photo={form.photo} color={form.avatarColor} className="avatar-xl" />
          <button
            type="button"
            className="avatar-camera"
            onClick={() => fileRef.current?.click()}
            aria-label="Upload profile photo"
            title="Upload photo"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" />
              <circle cx="12" cy="13.5" r="3.5" />
            </svg>
          </button>
          <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden onChange={pickPhoto} />
        </div>
        <div>
          <strong>{form.name || 'Your name'}</strong>
          <span>{form.role || 'Add your job title'}</span>
          <div className="photo-actions">
            <button type="button" className="btn btn-outline btn-sm" onClick={() => fileRef.current?.click()}>
              {form.photo ? 'Change photo' : 'Upload photo'}
            </button>
            {form.photo && (
              <button type="button" className="link-btn danger" onClick={() => setForm((f) => ({ ...f, photo: '' }))}>
                Remove
              </button>
            )}
          </div>
          {errors.photo && <span className="field-error">{errors.photo}</span>}
          {!form.photo && (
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
          )}
          {(form.photo ?? '') !== (state.profile.photo ?? '') ? (
            <span className="field-hint">Click Save changes to keep this change.</span>
          ) : (
            !form.photo && (
              <span className="field-hint">JPG, PNG, WebP or GIF, up to 5 MB. Or pick a colour for your initials.</span>
            )
          )}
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
