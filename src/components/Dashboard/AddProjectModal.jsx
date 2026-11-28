import { useState } from 'react'
import Modal from '../common/Modal'
import { useDashboard } from '../../store/DashboardContext'
import { makeProject } from '../../store/reducer'
import { isoFromToday } from '../../data/initialData'

export default function AddProjectModal({ onClose }) {
  const { state, dispatch, notify } = useDashboard()
  const [name, setName] = useState('')
  const [due, setDue] = useState(isoFromToday(7))
  const [status, setStatus] = useState(state.settings.preferences.defaultStatus)
  const [error, setError] = useState('')

  const submit = (e) => {
    e.preventDefault()
    if (!name.trim()) {
      setError('Please enter a project name.')
      return
    }
    const project = makeProject({ name, due, status }, state.projects.length)
    dispatch({ type: 'addProject', project })
    notify(`Project "${project.name}" added`)
    onClose()
  }

  return (
    <Modal title="Add Project" onClose={onClose}>
      <form className="form" onSubmit={submit} noValidate>
        <label className="field">
          Project name
          <input
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              setError('')
            }}
            placeholder="e.g. Checkout Redesign"
            maxLength={60}
          />
          {error && <span className="field-error">{error}</span>}
        </label>
        <label className="field">
          Due date
          <input type="date" value={due} onChange={(e) => setDue(e.target.value)} required />
        </label>
        <label className="field">
          Status
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="pending">Pending</option>
            <option value="running">Running</option>
            <option value="ended">Ended</option>
          </select>
        </label>
        <div className="form-actions">
          <button type="button" className="btn btn-outline" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            Add Project
          </button>
        </div>
      </form>
    </Modal>
  )
}
