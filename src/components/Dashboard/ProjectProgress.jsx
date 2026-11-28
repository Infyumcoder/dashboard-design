import { useState } from 'react'
import { useDashboard } from '../../store/DashboardContext'

// Segmented semi-circle gauge. pathLength="100" lets us work in percentages.
const R = 80
const ARC = `M ${100 - R} 100 A ${R} ${R} 0 0 1 ${100 + R} 100`
const GAP = 1.2 // gap between segments, in % of the arc

const SEGMENTS = [
  { key: 'ended', label: 'Completed', stroke: 'var(--c-ended)' },
  { key: 'running', label: 'In Progress', stroke: 'var(--c-running)' },
  { key: 'pending', label: 'Pending', stroke: 'url(#progress-hatch)' },
]

export default function ProjectProgress() {
  const { stats, state, dispatch } = useDashboard()
  const [hovered, setHovered] = useState(null)
  const total = stats.total

  // build arc segments; each starts where the previous ones end
  const pcts = SEGMENTS.map((s) => (total ? (stats[s.key] / total) * 100 : 0))
  const segments = SEGMENTS.map((s, i) => ({
    ...s,
    count: stats[s.key],
    pct: pcts[i],
    start: pcts.slice(0, i).reduce((a, b) => a + b, 0),
  }))
  const visible = segments.filter((s) => s.pct > 0)

  const focus = segments.find((s) => s.key === hovered)
  const headline = focus ?? segments[0]
  const headlinePct = Math.round(headline.pct)

  const toggleFilter = (key) =>
    dispatch({ type: 'setFilter', filter: state.projectFilter === key ? 'all' : key })

  return (
    <div className="card progress-card">
      <div className="card-head">
        <h3 className="card-title">Project Progress</h3>
        <span className="progress-total">{total} projects</span>
      </div>

      <div className="gauge">
        <svg viewBox="0 0 200 108" role="img" aria-label={`${headlinePct}% of projects ${headline.label.toLowerCase()}`}>
          <defs>
            <pattern id="progress-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="6" height="6" style={{ fill: 'var(--surface)' }} />
              <rect width="2.5" height="6" style={{ fill: 'var(--gauge-hatch)' }} />
            </pattern>
          </defs>

          {/* background track */}
          <path d={ARC} pathLength="100" fill="none" style={{ stroke: 'var(--gauge-track)' }} strokeWidth="22" />

          {visible.map((s) => {
            const gap = visible.length > 1 ? GAP : 0
            const len = Math.max(s.pct - gap, 0.5)
            return (
              <path
                key={s.key}
                d={ARC}
                pathLength="100"
                fill="none"
                style={{ stroke: s.stroke }}
                strokeWidth={hovered === s.key ? 26 : 22}
                strokeDasharray={`${len} 100`}
                strokeDashoffset={-(s.start + gap / 2)}
                className={`gauge-seg ${hovered && hovered !== s.key ? 'dim' : ''}`}
                onMouseEnter={() => setHovered(s.key)}
                onMouseLeave={() => setHovered(null)}
              />
            )
          })}
        </svg>

        <div className="gauge-label">
          <strong>{headlinePct}%</strong>
          <span>
            {focus ? focus.label : 'Project Ended'} · {headline.count} of {total}
          </span>
        </div>
      </div>

      <div className="progress-legend">
        {segments.map((s) => (
          <button
            type="button"
            key={s.key}
            className={`legend-tile ${s.key} ${hovered === s.key ? 'hover' : ''}`}
            aria-pressed={state.projectFilter === s.key}
            onMouseEnter={() => setHovered(s.key)}
            onMouseLeave={() => setHovered(null)}
            onFocus={() => setHovered(s.key)}
            onBlur={() => setHovered(null)}
            onClick={() => toggleFilter(s.key)}
            title={`Show ${s.label.toLowerCase()} projects in the project list`}
          >
            <span className="legend-name">
              <i className={`dot ${s.key}`} /> {s.label}
            </span>
            <span className="legend-count">{s.count}</span>
            <span className="legend-pct">{Math.round(s.pct)}%</span>
          </button>
        ))}
      </div>
    </div>
  )
}
