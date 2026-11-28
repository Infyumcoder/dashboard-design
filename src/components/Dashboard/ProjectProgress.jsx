import { useDashboard } from '../../store/DashboardContext'

// Semi-circle gauge built with SVG stroke-dasharray, driven by real project counts.
const R = 80
const HALF = Math.PI * R // length of the half circle
const ARC = `M ${100 - R} 100 A ${R} ${R} 0 0 1 ${100 + R} 100`

export default function ProjectProgress() {
  const { stats } = useDashboard()
  const total = stats.total || 1
  const endedShare = stats.ended / total
  const runningShare = stats.running / total
  const percent = stats.total ? Math.floor(endedShare * 100) : 0

  const completedLen = endedShare * HALF
  const runningLen = (endedShare + runningShare) * HALF

  return (
    <div className="card progress-card">
      <h3 className="card-title">Project Progress</h3>

      <div className="gauge">
        <svg viewBox="0 0 200 115" role="img" aria-label={`${percent}% of projects ended`}>
          <defs>
            <pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="8" height="8" fill="#fff" />
              <rect width="3.5" height="8" fill="#9aa8a0" />
            </pattern>
          </defs>
          {/* pending (hatched) – full arc underneath */}
          <path d={ARC} fill="none" stroke="url(#hatch)" strokeWidth="34" strokeLinecap="round" />
          {runningLen > 0 && (
            <path
              d={ARC}
              fill="none"
              stroke="#14452c"
              strokeWidth="34"
              strokeLinecap="round"
              strokeDasharray={`${runningLen} ${HALF * 2}`}
              className="gauge-seg"
            />
          )}
          {completedLen > 0 && (
            <path
              d={ARC}
              fill="none"
              stroke="#1f7a4d"
              strokeWidth="34"
              strokeLinecap="round"
              strokeDasharray={`${completedLen} ${HALF * 2}`}
              className="gauge-seg"
            />
          )}
        </svg>
        <div className="gauge-label">
          <strong>{percent}%</strong>
          <span>Project Ended</span>
        </div>
      </div>

      <div className="legend">
        <span title={`${stats.ended} projects`}>
          <i className="dot completed" /> Completed
        </span>
        <span title={`${stats.running} projects`}>
          <i className="dot progress" /> In Progress
        </span>
        <span title={`${stats.pending} projects`}>
          <i className="dot pending" /> Pending
        </span>
      </div>
    </div>
  )
}
