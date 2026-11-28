import {
  initialProjects,
  initialMembers,
  initialNotifications,
  initialMessages,
  isoFromToday,
  SHAPES,
  AVATAR_COLORS,
} from '../data/initialData'

const STORAGE_KEY = 'donezo-data-v1'

export const PROJECT_STATUSES = ['pending', 'running', 'ended']
export const PROJECT_STATUS_LABEL = { pending: 'Pending', running: 'Running', ended: 'Ended' }

export const MEMBER_STATUSES = ['pending', 'progress', 'completed']
export const MEMBER_STATUS_LABEL = { pending: 'Pending', progress: 'In Progress', completed: 'Completed' }

const nextIn = (list, current) => list[(list.indexOf(current) + 1) % list.length]

export const newId = () =>
  globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`

export function makeProject({ name, due, status }, index = 0) {
  return {
    id: newId(),
    name: String(name).trim(),
    due: /^\d{4}-\d{2}-\d{2}$/.test(due ?? '') ? due : isoFromToday(7),
    status: PROJECT_STATUSES.includes(status) ? status : 'pending',
    shape: SHAPES[index % SHAPES.length],
  }
}

export function makeMember({ name, task, status }, index = 0) {
  return {
    id: newId(),
    name: String(name).trim(),
    task: String(task ?? '').trim() || 'Unassigned',
    status: MEMBER_STATUSES.includes(status) ? status : 'pending',
    bg: AVATAR_COLORS[index % AVATAR_COLORS.length],
  }
}

export function loadInitialState() {
  let saved = null
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
  } catch {
    saved = null
  }
  return {
    projects: Array.isArray(saved?.projects) ? saved.projects : initialProjects,
    members: Array.isArray(saved?.members) ? saved.members : initialMembers,
    notifications: initialNotifications,
    messages: initialMessages,
    query: '',
    projectFilter: 'all', // 'all' | 'ended' | 'running' | 'pending'
  }
}

export function saveState({ projects, members }) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ projects, members }))
  } catch {
    // storage blocked (private mode etc.) – the app still works in memory
  }
}

export function reducer(state, action) {
  switch (action.type) {
    case 'addProject':
      return { ...state, projects: [action.project, ...state.projects] }
    case 'importData':
      return {
        ...state,
        projects: [...action.projects, ...state.projects],
        members: [...state.members, ...action.members],
      }
    case 'cycleProject':
      return {
        ...state,
        projects: state.projects.map((p) =>
          p.id === action.id ? { ...p, status: nextIn(PROJECT_STATUSES, p.status) } : p,
        ),
      }
    case 'deleteProject':
      return { ...state, projects: state.projects.filter((p) => p.id !== action.id) }
    case 'addMember':
      return { ...state, members: [...state.members, action.member] }
    case 'cycleMember':
      return {
        ...state,
        members: state.members.map((m) =>
          m.id === action.id ? { ...m, status: nextIn(MEMBER_STATUSES, m.status) } : m,
        ),
      }
    case 'deleteMember':
      return { ...state, members: state.members.filter((m) => m.id !== action.id) }
    case 'setQuery':
      return { ...state, query: action.query }
    case 'setFilter':
      return { ...state, projectFilter: action.filter }
    case 'markRead':
      return { ...state, [action.kind]: state[action.kind].map((n) => ({ ...n, read: true })) }
    default:
      return state
  }
}
