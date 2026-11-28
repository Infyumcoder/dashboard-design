import { useState } from 'react'
import { PlusIcon, TrashIcon, CloseIcon } from '../Icons'
import { useDashboard } from '../../store/DashboardContext'
import { PROJECT_STATUS_LABEL } from '../../store/reducer'
import AddProjectModal from './AddProjectModal'

function ProjectIcon({ shape }) {
  switch (shape) {
    case 'slash':
      return (
        <svg width="22" height="22" viewBox="0 0 24 24" stroke="#3b5bdb" strokeWidth="2.6" strokeLinecap="round">
          <path d="M4 12l5-5M7 18l11-11M14 18l5-5" />
        </svg>
      )
    case 'pie':
      return (
        <svg width="22" height="22" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="10" fill="#1c8a8a" />
          <path d="M12 12V2a10 10 0 0 1 8.7 5z" fill="#7fd1c7" />
          <path d="M12 12l-8.7 5A10 10 0 0 1 2 12z" fill="#fff" opacity="0.7" />
        </svg>
      )
    case 'plus':
      return (
        <svg width="22" height="22" viewBox="0 0 24 24">
          <rect x="10" y="2" width="4" height="9" rx="2" fill="#4dabf7" />
          <rect x="10" y="13" width="4" height="9" rx="2" fill="#f783ac" />
          <rect x="2" y="10" width="9" height="4" rx="2" fill="#2f9e44" />
          <rect x="13" y="10" width="9" height="4" rx="2" fill="#ffd43b" />
        </svg>
      )
    case 'check':
      return (
        <svg width="22" height="22" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="10" fill="#f59f00" />
          <path d="M7 12l3.5 3.5L17 9" stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round" />
        </svg>
      )
    default:
      return (
        <svg width="22" height="22" viewBox="0 0 24 24">
          <circle cx="12" cy="7" r="5" fill="#e8590c" />
          <circle cx="6.5" cy="16" r="5" fill="#5f3dc4" />
          <circle cx="17.5" cy="16" r="5" fill="#7048e8" />
        </svg>
      )
  }
}

const formatDate = (iso) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

const todayIso = () => new Date().toISOString().slice(0, 10)

// open work first (soonest due date on top), finished work last
const sortProjects = (a, b) => {
  const aDone = a.status === 'ended'
  const bDone = b.status === 'ended'
  if (aDone !== bDone) return aDone ? 1 : -1
  return aDone ? b.due.localeCompare(a.due) : a.due.localeCompare(b.due)
}

export default function ProjectList({ showAll = false }) {
  const { state, dispatch, notify } = useDashboard()
  const [showAdd, setShowAdd] = useState(false)
  const { projectFilter, query } = state
  const q = query.trim().toLowerCase()
  const today = todayIso()

  const visible = state.projects
    .filter((p) => projectFilter === 'all' || p.status === projectFilter)
    .filter((p) => !q || p.name.toLowerCase().includes(q))
    .sort(sortProjects)

  const remove = (p) => {
    dispatch({ type: 'deleteProject', id: p.id })
    notify(`Deleted "${p.name}"`)
  }

  return (
    <div className={`card project-list ${showAll ? 'full' : ''}`}>
      <div className="card-head">
        <h3 className="card-title">Project</h3>
        <div className="card-head-actions">
          {projectFilter !== 'all' && (
            <button
              type="button"
              className="filter-chip"
              onClick={() => dispatch({ type: 'setFilter', filter: 'all' })}
              aria-label={`Clear ${PROJECT_STATUS_LABEL[projectFilter]} filter`}
            >
              {PROJECT_STATUS_LABEL[projectFilter]} <CloseIcon size={12} />
            </button>
          )}
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setShowAdd(true)}>
            <PlusIcon size={14} /> New
          </button>
        </div>
      </div>

      {visible.length === 0 ? (
        <p className="empty">{q ? `No projects match "${query}".` : 'No projects here yet.'}</p>
      ) : (
        <ul>
          {visible.map((p) => {
            const overdue = p.status !== 'ended' && p.due < today
            return (
              <li key={p.id}>
                <span className="project-icon">
                  <ProjectIcon shape={p.shape} />
                </span>
                <div className="project-text">
                  <p className={`project-name ${p.status === 'ended' ? 'done' : ''}`}>{p.name}</p>
                  <p className={`project-due ${overdue ? 'overdue' : ''}`}>
                    Due date: {formatDate(p.due)}
                    {overdue && ' · Overdue'}
                  </p>
                </div>
                <button
                  type="button"
                  className={`status-btn ${p.status}`}
                  onClick={() => dispatch({ type: 'cycleProject', id: p.id })}
                  title="Click to change status"
                >
                  {PROJECT_STATUS_LABEL[p.status]}
                </button>
                <button
                  type="button"
                  className="row-delete"
                  onClick={() => remove(p)}
                  aria-label={`Delete ${p.name}`}
                >
                  <TrashIcon size={14} />
                </button>
              </li>
            )
          })}
        </ul>
      )}

      {showAdd && <AddProjectModal onClose={() => setShowAdd(false)} />}
    </div>
  )
}
