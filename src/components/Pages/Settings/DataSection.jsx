import { useState } from 'react'
import { useDashboard } from '../../../store/DashboardContext'
import Modal from '../../common/Modal'
import ImportButton from '../../Dashboard/ImportButton'

export default function DataSection() {
  const { state, dispatch, notify } = useDashboard()
  const [confirmReset, setConfirmReset] = useState(false)

  const exportData = () => {
    const data = JSON.stringify({ projects: state.projects, members: state.members }, null, 2)
    const url = URL.createObjectURL(new Blob([data], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `donezo-export-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    notify('Export downloaded')
  }

  return (
    <div className="settings-section">
      <div className="section-head">
        <h2>Data &amp; Privacy</h2>
        <p>Your projects and team are stored in this browser. Back them up or move them to another device.</p>
      </div>

      <div className="sub-card">
        <div className="data-stats">
          <div>
            <strong>{state.projects.length}</strong>
            <span>Projects</span>
          </div>
          <div>
            <strong>{state.members.length}</strong>
            <span>Team members</span>
          </div>
        </div>
      </div>

      <div className="sub-card action-row">
        <div>
          <h3>Export your data</h3>
          <p>Download all projects and team members as a JSON file.</p>
        </div>
        <button type="button" className="btn btn-outline" onClick={exportData}>
          Export JSON
        </button>
      </div>

      <div className="sub-card action-row">
        <div>
          <h3>Import data</h3>
          <p>Add projects and members from a JSON file exported earlier.</p>
        </div>
        <ImportButton />
      </div>

      <div className="sub-card action-row danger">
        <div>
          <h3>Reset dashboard data</h3>
          <p>Replace all projects and team members with the original sample data. This can’t be undone.</p>
        </div>
        <button type="button" className="btn btn-danger" onClick={() => setConfirmReset(true)}>
          Reset data
        </button>
      </div>

      {confirmReset && (
        <Modal title="Reset dashboard data?" onClose={() => setConfirmReset(false)}>
          <p className="modal-text">
            All {state.projects.length} projects and {state.members.length} team members will be replaced with the
            sample data. Export first if you want to keep them.
          </p>
          <div className="form-actions">
            <button type="button" className="btn btn-outline" onClick={() => setConfirmReset(false)}>
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => {
                dispatch({ type: 'resetData' })
                setConfirmReset(false)
                notify('Dashboard data reset')
              }}
            >
              Reset data
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}
