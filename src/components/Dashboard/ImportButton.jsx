import { useRef } from 'react'
import { useDashboard } from '../../store/DashboardContext'
import { makeProject, makeMember } from '../../store/reducer'

/*
  Accepts a .json file shaped like either:
    [ { "name": "...", "due": "2026-12-01", "status": "running" }, ... ]       (projects)
  or
    { "projects": [ ... ], "members": [ { "name": "...", "task": "...", "status": "progress" } ] }
*/
function parseImport(json, projectCount, memberCount) {
  const rawProjects = Array.isArray(json) ? json : Array.isArray(json?.projects) ? json.projects : []
  const rawMembers = Array.isArray(json?.members) ? json.members : []

  const valid = (item) => item && typeof item.name === 'string' && item.name.trim()
  return {
    projects: rawProjects.filter(valid).map((p, i) => makeProject(p, projectCount + i)),
    members: rawMembers.filter(valid).map((m, i) => makeMember(m, memberCount + i)),
  }
}

export default function ImportButton() {
  const { state, dispatch, notify } = useDashboard()
  const inputRef = useRef(null)

  const onFile = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = '' // allow importing the same file again
    if (!file) return
    try {
      const json = JSON.parse(await file.text())
      const { projects, members } = parseImport(json, state.projects.length, state.members.length)
      if (!projects.length && !members.length) {
        notify('No projects or members found in that file')
        return
      }
      dispatch({ type: 'importData', projects, members })
      notify(`Imported ${projects.length} project(s) and ${members.length} member(s)`)
    } catch {
      notify('Could not read that file — please choose a valid JSON file')
    }
  }

  return (
    <>
      <button type="button" className="btn btn-outline" onClick={() => inputRef.current?.click()}>
        Import Data
      </button>
      <input ref={inputRef} type="file" accept=".json,application/json" hidden onChange={onFile} />
    </>
  )
}
