import { useState } from 'react'
import Modal from '../common/Modal'
import { useDashboard } from '../../store/DashboardContext'
import { makeMember } from '../../store/reducer'

export default function AddMemberModal({ onClose }) {
  const { state, dispatch, notify } = useDashboard()
  const [name, setName] = useState('')
  const [task, setTask] = useState('')
  const [status, setStatus] = useState('pending')
  const [error, setError] = useState('')

  const submit = (e) => {
    e.preventDefault()
    if (!name.trim()) {
      setError('Please enter a name.')
      return
    }
    const member = makeMember({ name, task, status }, state.members.length)
    dispatch({ type: 'addMember', member })
    notify(`${member.name} joined the team`)
    onClose()
  }

  return (
    <Modal title="Add Member" onClose={onClose}>
      <form className="form" onSubmit={submit} noValidate>
        <label className="field">
          Full name
          <input
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              setError('')
            }}
            placeholder="e.g. Priya Shah"
            maxLength={40}
          />
          {error && <span className="field-error">{error}</span>}
        </label>
        <label className="field">
          Working on
          <input
            value={task}
            onChange={(e) => setTask(e.target.value)}
            placeholder="e.g. Checkout page UI"
            maxLength={60}
          />
        </label>
        <label className="field">
          Status
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="pending">Pending</option>
            <option value="progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </label>
        <div className="form-actions">
          <button type="button" className="btn btn-outline" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            Add Member
          </button>
        </div>
      </form>
    </Modal>
  )
}
