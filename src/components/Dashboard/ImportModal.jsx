import { useRef, useState } from 'react'
import Modal from '../common/Modal'
import { useDashboard } from '../../store/DashboardContext'
import { makeProject, makeMember, PROJECT_STATUS_LABEL, MEMBER_STATUS_LABEL } from '../../store/reducer'
import { parseImportFile, SAMPLE_JSON, SAMPLE_CSV, downloadText } from '../../utils/importData'
import { formatDate } from '../../utils/format'

const MAX_SIZE = 2 * 1024 * 1024 // 2 MB
const PREVIEW_ROWS = 5

export default function ImportModal({ onClose }) {
  const { state, dispatch, notify } = useDashboard()
  const inputRef = useRef(null)
  const [file, setFile] = useState(null) // { name, size }
  const [result, setResult] = useState(null) // { projects, members, skipped }
  const [error, setError] = useState('')
  const [dragging, setDragging] = useState(false)
  const [mode, setMode] = useState('add')

  const readFile = async (f) => {
    setError('')
    setResult(null)
    setFile(null)
    if (!f) return
    if (!/\.(json|csv)$/i.test(f.name)) {
      setError('Please choose a .json or .csv file.')
      return
    }
    if (f.size > MAX_SIZE) {
      setError('That file is larger than 2 MB.')
      return
    }
    try {
      const parsed = parseImportFile(await f.text(), f.name)
      if (!parsed.projects.length && !parsed.members.length) {
        setError('No projects or members with a name were found in this file.')
        return
      }
      setFile({ name: f.name, size: f.size })
      setResult(parsed)
    } catch (err) {
      setError(err.message || 'Could not read that file.')
    }
  }

  const onDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    readFile(e.dataTransfer.files?.[0])
  }

  const clearFile = () => {
    setFile(null)
    setResult(null)
    setError('')
  }

  const submit = () => {
    if (!result) return
    const projectBase = mode === 'replace' ? 0 : state.projects.length
    const memberBase = mode === 'replace' ? 0 : state.members.length
    const projects = result.projects.map((p, i) => makeProject(p, projectBase + i))
    const members = result.members.map((m, i) => makeMember(m, memberBase + i))
    dispatch({ type: 'importData', projects, members, mode })
    notify(
      `${mode === 'replace' ? 'Replaced data with' : 'Imported'} ${projects.length} project(s) and ${members.length} member(s)`,
      { force: true },
    )
    onClose()
  }

  const dateFormat = state.settings.preferences.dateFormat

  return (
    <Modal title="Import Data" onClose={onClose}>
      <div className="import">
        {!result ? (
          <div
            className={`dropzone ${dragging ? 'dragging' : ''} ${error ? 'has-error' : ''}`}
            onDragOver={(e) => {
              e.preventDefault()
              setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
          >
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 15V3M7 8l5-5 5 5" />
              <path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" />
            </svg>
            <p>
              <strong>Drag &amp; drop your file here</strong>
              <span>JSON or CSV, up to 2 MB</span>
            </p>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => inputRef.current?.click()}>
              Browse file
            </button>
            <input
              ref={inputRef}
              type="file"
              accept=".json,.csv,application/json,text/csv"
              hidden
              onChange={(e) => {
                readFile(e.target.files?.[0])
                e.target.value = ''
              }}
            />
          </div>
        ) : (
          <>
            <div className="file-chip">
              <span className="file-ext">{file.name.split('.').pop().toUpperCase()}</span>
              <div>
                <strong>{file.name}</strong>
                <span>{(file.size / 1024).toFixed(1)} KB</span>
              </div>
              <button type="button" className="link-btn" onClick={clearFile}>
                Change
              </button>
            </div>

            <div className="import-summary">
              <div>
                <strong>{result.projects.length}</strong>
                <span>Projects</span>
              </div>
              <div>
                <strong>{result.members.length}</strong>
                <span>Members</span>
              </div>
              <div className={result.skipped ? 'warn' : ''}>
                <strong>{result.skipped}</strong>
                <span>Skipped</span>
              </div>
            </div>

            {result.projects.length > 0 && (
              <ul className="import-preview">
                {result.projects.slice(0, PREVIEW_ROWS).map((p, i) => (
                  <li key={i}>
                    <span>{p.name}</span>
                    <span className="muted">{p.due ? formatDate(p.due, dateFormat) : 'Due in 7 days'}</span>
                    <span className={`status-btn ${p.status}`}>{PROJECT_STATUS_LABEL[p.status]}</span>
                  </li>
                ))}
                {result.members.slice(0, Math.max(0, PREVIEW_ROWS - result.projects.length)).map((m, i) => (
                  <li key={`m${i}`}>
                    <span>{m.name}</span>
                    <span className="muted">{m.task || 'Unassigned'}</span>
                    <span className="muted">{MEMBER_STATUS_LABEL[m.status]}</span>
                  </li>
                ))}
                {result.projects.length + result.members.length > PREVIEW_ROWS && (
                  <li className="more">+ {result.projects.length + result.members.length - PREVIEW_ROWS} more</li>
                )}
              </ul>
            )}

            <div className="import-mode" role="radiogroup" aria-label="Import mode">
              <label className={mode === 'add' ? 'on' : ''}>
                <input type="radio" name="mode" value="add" checked={mode === 'add'} onChange={() => setMode('add')} />
                <strong>Add to existing</strong>
                <span>Keep current data and add these items</span>
              </label>
              <label className={mode === 'replace' ? 'on' : ''}>
                <input type="radio" name="mode" value="replace" checked={mode === 'replace'} onChange={() => setMode('replace')} />
                <strong>Replace existing</strong>
                <span>Remove current projects{result.members.length ? ' and members' : ''} first</span>
              </label>
            </div>
          </>
        )}

        {error && <p className="field-error" role="alert">{error}</p>}

        <p className="import-samples">
          Need a template? Download a sample{' '}
          <button type="button" className="link-btn" onClick={() => downloadText(SAMPLE_JSON, 'donezo-sample.json', 'application/json')}>
            JSON
          </button>{' '}
          or{' '}
          <button type="button" className="link-btn" onClick={() => downloadText(SAMPLE_CSV, 'donezo-sample.csv', 'text/csv')}>
            CSV
          </button>{' '}
          file.
        </p>

        <div className="form-actions">
          <button type="button" className="btn btn-outline" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="btn btn-primary" onClick={submit} disabled={!result}>
            Import
          </button>
        </div>
      </div>
    </Modal>
  )
}
