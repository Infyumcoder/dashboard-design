import { useState } from 'react'
import { WEEK_DAYS, analyticsWeeks } from '../../data/initialData'

const GRID = [100, 75, 50, 25, 0]
const average = (list) => Math.round(list.reduce((a, b) => a + b, 0) / list.length)

export default function ProjectAnalytics() {
  const [todayIdx] = useState(() => new Date().getDay())
  const [week, setWeek] = useState('this')
  const [selected, setSelected] = useState(todayIdx)
  const [hovered, setHovered] = useState(null)

  const values = analyticsWeeks[week]
  const shown = hovered ?? selected
  const avg = average(values)
  const diff = average(analyticsWeeks.this) - average(analyticsWeeks.last)
  const isUpcoming = (i) => week === 'this' && i > todayIdx

  return (
    <div className="card analytics">
      <div className="card-head">
        <h3 className="card-title">Project Analytics</h3>
        <div className="segmented" role="group" aria-label="Choose week">
          {[
            ['this', 'This week'],
            ['last', 'Last week'],
          ].map(([key, label]) => (
            <button key={key} type="button" aria-pressed={week === key} onClick={() => setWeek(key)}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="analytics-kpi">
        <strong>{avg}%</strong>
        <span>avg. tasks done</span>
        {week === 'this' && (
          <span className={`trend ${diff >= 0 ? 'up' : 'down'}`}>
            {diff >= 0 ? '▲' : '▼'} {Math.abs(diff)}% vs last week
          </span>
        )}
      </div>

      <div className="chart">
        <div className="chart-grid" aria-hidden="true">
          {GRID.map((v) => (
            <div className="grid-line" key={v}>
              <span>{v}%</span>
            </div>
          ))}
        </div>

        <div className="chart-bars" onMouseLeave={() => setHovered(null)}>
          {values.map((value, i) => {
            const upcoming = isUpcoming(i)
            const active = i === shown
            const kind = upcoming ? 'upcoming' : active ? 'active' : 'past'
            const day = WEEK_DAYS[i]
            return (
              <button
                type="button"
                key={day.short}
                className={`chart-col ${active ? 'is-active' : ''}`}
                onClick={() => setSelected(i)}
                onMouseEnter={() => setHovered(i)}
                onFocus={() => setHovered(i)}
                onBlur={() => setHovered(null)}
                aria-pressed={i === selected}
                aria-label={`${day.label}: ${value}%${upcoming ? ' planned' : ''}`}
              >
                <span className="chart-track">
                  <span className={`chart-bar ${kind}`} style={{ height: `${Math.max(value, 4)}%` }}>
                    {active && (
                      <span className="chart-tip">
                        {day.short} · {value}%{upcoming ? ' planned' : ''}
                      </span>
                    )}
                  </span>
                </span>
                <span className="chart-day">
                  {day.short.charAt(0)}
                  {week === 'this' && i === todayIdx && <i className="today-dot" title="Today" />}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
