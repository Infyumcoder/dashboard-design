const DAY = 24 * 60 * 60 * 1000

// Date string (YYYY-MM-DD) `offset` days from today, so the demo always looks current.
export const isoFromToday = (offset) =>
  new Date(Date.now() + offset * DAY).toISOString().slice(0, 10)

export const SHAPES = ['slash', 'pie', 'plus', 'check', 'dots']

const projectSeed = [
  // upcoming (running / pending)
  ['Develop API Endpoints', -2, 'running'],
  ['Onboarding Flow', 0, 'running'],
  ['Build Dashboard', 2, 'running'],
  ['Optimize Page Load', 7, 'pending'],
  ['Cross-Browser Testing', 8, 'running'],
  ['Payment Gateway Integration', 10, 'running'],
  ['Dark Mode Support', 12, 'pending'],
  ['Email Notification Service', 14, 'running'],
  ['User Profile Settings', 16, 'running'],
  ['Admin Role Permissions', 18, 'running'],
  ['File Upload Module', 21, 'running'],
  ['Analytics Event Tracking', 24, 'running'],
  ['Accessibility Audit Fixes', 27, 'running'],
  ['Mobile Navigation Redesign', 30, 'running'],
  // done
  ['Landing Page Redesign', -40, 'ended'],
  ['Database Migration', -36, 'ended'],
  ['Login & Signup Pages', -33, 'ended'],
  ['CI/CD Pipeline Setup', -30, 'ended'],
  ['Design System Tokens', -27, 'ended'],
  ['Search Indexing', -24, 'ended'],
  ['Invoice PDF Export', -20, 'ended'],
  ['Team Invite Flow', -15, 'ended'],
  ['Error Logging Setup', -10, 'ended'],
  ['Unit Test Coverage', -6, 'ended'],
]

export const initialProjects = projectSeed.map(([name, offset, status], i) => ({
  id: `p${i + 1}`,
  name,
  due: isoFromToday(offset),
  status,
  shape: SHAPES[i % SHAPES.length],
}))

export const AVATAR_COLORS = ['#f8c4c4', '#c8ef9a', '#c3c9f5', '#f9dcaa', '#b5e3e0', '#f3c4ec']

export const initialMembers = [
  { id: 'm1', name: 'Alexandra Deff', task: 'Github Project Repository', status: 'completed', bg: AVATAR_COLORS[0] },
  { id: 'm2', name: 'Edwin Adenike', task: 'Integrate User Authentication System', status: 'progress', bg: AVATAR_COLORS[1] },
  { id: 'm3', name: 'Isaac Oluwatemilorun', task: 'Develop Search and Filter Functionality', status: 'pending', bg: AVATAR_COLORS[2] },
  { id: 'm4', name: 'David Oshodi', task: 'Responsive Layout for Homepage', status: 'progress', bg: AVATAR_COLORS[3] },
]

export const initialNotifications = [
  { id: 'n1', text: 'Edwin moved "Build Dashboard" to In Progress', time: '5 min ago', read: false },
  { id: 'n2', text: 'Meeting with Arc Company starts at 02.00 pm', time: '1 hour ago', read: false },
  { id: 'n3', text: 'Alexandra completed "Github Project Repository"', time: 'Yesterday', read: false },
]

export const initialMessages = [
  { id: 'msg1', text: 'David: Homepage layout is ready for review', time: '12 min ago', read: false },
  { id: 'msg2', text: 'Isaac: Can we sync on the filter API?', time: '2 hours ago', read: false },
  { id: 'msg3', text: 'Arc Company: Looking forward to the call', time: 'Yesterday', read: true },
]

export const initialProfile = {
  name: 'Totok Michael',
  email: 'tmichael20@mail.com',
  phone: '',
  role: 'Project Manager',
  location: '',
  bio: '',
  avatarColor: '#f4c7c3',
  photo: '',
}

const detectTimezone = () => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  } catch {
    return 'UTC'
  }
}

export const initialSettings = {
  notifications: {
    emailAssigned: true,
    emailStatus: true,
    emailWeekly: false,
    appMentions: true,
    appMeetings: true,
    toasts: true,
  },
  preferences: {
    timezone: detectTimezone(),
    dateFormat: 'MMM D, YYYY',
    defaultStatus: 'pending',
    theme: 'light', // light | dark | system
  },
  security: {
    twoFactor: false,
  },
}

// Sunday → Saturday, same order as Date#getDay()
export const WEEK_DAYS = [
  { short: 'Sun', label: 'Sunday' },
  { short: 'Mon', label: 'Monday' },
  { short: 'Tue', label: 'Tuesday' },
  { short: 'Wed', label: 'Wednesday' },
  { short: 'Thu', label: 'Thursday' },
  { short: 'Fri', label: 'Friday' },
  { short: 'Sat', label: 'Saturday' },
]

// % of planned tasks completed per day
export const analyticsWeeks = {
  this: [38, 66, 74, 92, 81, 45, 57],
  last: [30, 52, 61, 70, 66, 40, 48],
}
