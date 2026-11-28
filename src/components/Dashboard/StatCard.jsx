import { ArrowUpRightIcon } from '../Icons'

export default function StatCard({ title, value, change, note, highlight = false, active = false, onOpen }) {
  return (
    <div className={`card stat-card ${highlight ? 'highlight' : ''} ${active ? 'active' : ''}`}>
      <div className="stat-head">
        <h3>{title}</h3>
        <button
          type="button"
          className="circle-btn"
          aria-label={`Show ${title.toLowerCase()} in project list`}
          aria-pressed={active}
          onClick={onOpen}
        >
          <ArrowUpRightIcon size={16} />
        </button>
      </div>
      <p className="stat-value">{value}</p>
      <p className="stat-note">
        {change !== undefined && <span className="stat-chip">{change}▲</span>}
        {note}
      </p>
    </div>
  )
}
