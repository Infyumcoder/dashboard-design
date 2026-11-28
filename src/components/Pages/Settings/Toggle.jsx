// Accessible on/off switch row: title + description on the left, switch on the right.
export default function Toggle({ id, title, description, checked, onChange }) {
  return (
    <div className="toggle-row">
      <label htmlFor={id} className="toggle-text">
        <strong>{title}</strong>
        {description && <span>{description}</span>}
      </label>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        className={`switch ${checked ? 'on' : ''}`}
        onClick={() => onChange(!checked)}
      >
        <span className="switch-thumb" />
      </button>
    </div>
  )
}
