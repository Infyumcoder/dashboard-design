import { useState } from 'react'
import { weeklyAnalytics } from '../../data/initialData'

export default function ProjectAnalytics() {
  // index of the bar whose value is shown; defaults to Tuesday like the design
  const [active, setActive] = useState(2)
  const [hovered, setHovered] = useState(null)
  const shown = hovered ?? active

  return (
    <div className="card analytics">
      <div className="card-head">
        <h3 className="card-title">Project Analytics</h3>
        <span className="analytics-summary">
          {weeklyAnalytics[shown].label}: <strong>{weeklyAnalytics[shown].value}%</strong> tasks done
        </span>
      </div>
      <div className="bars" onMouseLeave={() => setHovered(null)}>
        {weeklyAnalytics.map((d, i) => (
          <button
            type="button"
            className={`bar-col ${i === shown ? 'selected' : ''}`}
            key={d.label}
            onClick={() => setActive(i)}
            onMouseEnter={() => setHovered(i)}
            onFocus={() => setHovered(i)}
            onBlur={() => setHovered(null)}
            aria-label={`${d.label}: ${d.value}%`}
            aria-pressed={i === active}
          >
            <span className="bar-track">
              <span className={`bar ${d.variant}`} style={{ height: `${d.height}%` }}>
                {i === shown && <span className="bar-label">{d.value}%</span>}
              </span>
            </span>
            <span className="bar-day">{d.day}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
