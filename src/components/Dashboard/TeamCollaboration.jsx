import { useState } from 'react'
import { PlusIcon, TrashIcon } from '../Icons'
import { useDashboard } from '../../store/DashboardContext'
import { MEMBER_STATUS_LABEL } from '../../store/reducer'
import AddMemberModal from './AddMemberModal'

const initials = (name) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('')

export default function TeamCollaboration() {
  const { state, dispatch, notify } = useDashboard()
  const [showAdd, setShowAdd] = useState(false)
  const q = state.query.trim().toLowerCase()

  const visible = state.members.filter(
    (m) => !q || m.name.toLowerCase().includes(q) || m.task.toLowerCase().includes(q),
  )

  const remove = (m) => {
    dispatch({ type: 'deleteMember', id: m.id })
    notify(`${m.name} removed from the team`)
  }

  return (
    <div className="card team">
      <div className="card-head">
        <h3 className="card-title">Team Collaboration</h3>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => setShowAdd(true)}>
          <PlusIcon size={14} /> Add Member
        </button>
      </div>

      {visible.length === 0 ? (
        <p className="empty">{q ? `No team members match "${state.query}".` : 'No team members yet.'}</p>
      ) : (
        <ul>
          {visible.map((m) => (
            <li key={m.id}>
              <div className="avatar" style={{ background: m.bg }}>
                {initials(m.name)}
              </div>
              <div className="member-info">
                <p className="member-name">{m.name}</p>
                <p className="member-task">
                  Working on <strong>{m.task}</strong>
                </p>
              </div>
              <button
                type="button"
                className={`status ${m.status}`}
                onClick={() => dispatch({ type: 'cycleMember', id: m.id })}
                title="Click to change status"
              >
                {MEMBER_STATUS_LABEL[m.status]}
              </button>
              <button
                type="button"
                className="row-delete"
                onClick={() => remove(m)}
                aria-label={`Remove ${m.name}`}
              >
                <TrashIcon size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}

      {showAdd && <AddMemberModal onClose={() => setShowAdd(false)} />}
    </div>
  )
}
