import { initialsOf } from '../../utils/format'

// Profile picture with an initials fallback.
export default function Avatar({ name, photo, color, className = '' }) {
  if (photo) {
    return <img className={`avatar avatar-img ${className}`} src={photo} alt={name ? `${name}'s profile photo` : 'Profile photo'} />
  }
  return (
    <div className={`avatar ${className}`} style={{ background: color }} aria-hidden="true">
      {initialsOf(name)}
    </div>
  )
}
