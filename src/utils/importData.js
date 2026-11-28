// Parsing for the "Import Data" dialog. Supports JSON and CSV files.

const PROJECT_ALIASES = {
  pending: 'pending', todo: 'pending', 'to do': 'pending', 'on hold': 'pending', discuss: 'pending',
  running: 'running', active: 'running', 'in progress': 'running', progress: 'running', ongoing: 'running',
  ended: 'ended', done: 'ended', completed: 'ended', complete: 'ended', finished: 'ended', closed: 'ended',
}

const MEMBER_ALIASES = {
  pending: 'pending', todo: 'pending', 'to do': 'pending',
  progress: 'progress', 'in progress': 'progress', running: 'progress', active: 'progress',
  completed: 'completed', complete: 'completed', done: 'completed', ended: 'completed',
}

const clean = (v) => String(v ?? '').trim()
const norm = (v) => clean(v).toLowerCase().replace(/[_-]+/g, ' ')

// accepts 2026-12-01, 12/01/2026, "Dec 1, 2026"… returns YYYY-MM-DD or ''
export function toIsoDate(value) {
  const v = clean(value)
  if (!v) return ''
  if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return v
  const d = new Date(v)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

// small RFC-4180 style parser: handles quotes, escaped quotes and commas inside quotes
export function parseCsv(text) {
  const rows = []
  let row = []
  let field = ''
  let quoted = false
  const src = text.replace(/^﻿/, '')

  for (let i = 0; i < src.length; i++) {
    const c = src[i]
    if (quoted) {
      if (c === '"' && src[i + 1] === '"') {
        field += '"'
        i++
      } else if (c === '"') quoted = false
      else field += c
    } else if (c === '"') quoted = true
    else if (c === ',') {
      row.push(field)
      field = ''
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && src[i + 1] === '\n') i++
      row.push(field)
      rows.push(row)
      row = []
      field = ''
    } else field += c
  }
  if (field || row.length) {
    row.push(field)
    rows.push(row)
  }
  return rows.filter((r) => r.some((cell) => cell.trim()))
}

function normaliseProject(p) {
  return {
    name: clean(p.name ?? p.project ?? p.title),
    due: toIsoDate(p.due ?? p.dueDate ?? p.due_date ?? p.deadline),
    status: PROJECT_ALIASES[norm(p.status)] ?? 'pending',
  }
}

function normaliseMember(m) {
  return {
    name: clean(m.name ?? m.member),
    task: clean(m.task ?? m.workingOn ?? m.working_on),
    status: MEMBER_ALIASES[norm(m.status)] ?? 'pending',
  }
}

function fromJson(text) {
  const json = JSON.parse(text)
  const rawProjects = Array.isArray(json) ? json : Array.isArray(json?.projects) ? json.projects : []
  const rawMembers = Array.isArray(json?.members) ? json.members : []
  if (!Array.isArray(json) && !Array.isArray(json?.projects) && !Array.isArray(json?.members)) {
    throw new Error('The JSON must be an array of projects or an object with "projects" / "members".')
  }
  return { rawProjects, rawMembers }
}

function fromCsv(text) {
  const rows = parseCsv(text)
  if (rows.length < 2) throw new Error('The CSV needs a header row and at least one data row.')
  const header = rows[0].map((h) => norm(h).replace(/\s+/g, ''))
  if (!header.includes('name')) throw new Error('The CSV header must include a "name" column.')

  const rawProjects = []
  const rawMembers = []
  for (const cells of rows.slice(1)) {
    const obj = {}
    header.forEach((key, i) => (obj[key] = cells[i] ?? ''))
    obj.dueDate = obj.duedate
    obj.workingOn = obj.workingon
    // a "type" column lets one CSV hold both; without it every row is a project
    if (norm(obj.type) === 'member') rawMembers.push(obj)
    else rawProjects.push(obj)
  }
  return { rawProjects, rawMembers }
}

// Returns { projects, members, skipped } with normalised raw objects (not yet given ids)
export function parseImportFile(text, fileName) {
  const isCsv = /\.csv$/i.test(fileName) || (!/\.json$/i.test(fileName) && !/^\s*[[{]/.test(text))
  let parsed
  try {
    parsed = isCsv ? fromCsv(text) : fromJson(text)
  } catch (err) {
    if (err instanceof SyntaxError) throw new Error('This file is not valid JSON.', { cause: err })
    throw err
  }

  const projects = parsed.rawProjects.filter((p) => p && typeof p === 'object').map(normaliseProject)
  const members = parsed.rawMembers.filter((m) => m && typeof m === 'object').map(normaliseMember)
  const total = parsed.rawProjects.length + parsed.rawMembers.length
  const validProjects = projects.filter((p) => p.name)
  const validMembers = members.filter((m) => m.name)

  return {
    projects: validProjects,
    members: validMembers,
    skipped: total - validProjects.length - validMembers.length,
  }
}

export const SAMPLE_JSON = JSON.stringify(
  {
    projects: [
      { name: 'Landing Page Revamp', due: '2026-12-15', status: 'running' },
      { name: 'Mobile App QA', due: '2026-12-22', status: 'pending' },
      { name: 'Q3 Report', due: '2026-11-10', status: 'ended' },
    ],
    members: [{ name: 'Priya Shah', task: 'Landing Page Revamp', status: 'progress' }],
  },
  null,
  2,
)

export const SAMPLE_CSV = [
  'type,name,due,status,task',
  'project,Landing Page Revamp,2026-12-15,running,',
  'project,Mobile App QA,2026-12-22,pending,',
  'project,Q3 Report,2026-11-10,ended,',
  'member,Priya Shah,,progress,Landing Page Revamp',
].join('\n')

export function downloadText(text, fileName, type) {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  a.click()
  URL.revokeObjectURL(url)
}
