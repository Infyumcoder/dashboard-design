import { useState } from 'react'
import { SearchIcon, TasksIcon, TeamIcon, AnalyticsIcon, SettingsIcon } from '../../Icons'
import { useDashboard } from '../../../store/DashboardContext'
import '../Pages.css'
import '../../common/Modal.css'

const TOPICS = [
  { key: 'projects', label: 'Projects & tasks', icon: TasksIcon, text: 'Create, track and finish projects' },
  { key: 'team', label: 'Team', icon: TeamIcon, text: 'Invite people and follow their work' },
  { key: 'reports', label: 'Reports', icon: AnalyticsIcon, text: 'Understand analytics and progress' },
  { key: 'account', label: 'Account', icon: SettingsIcon, text: 'Profile, security and your data' },
]

const FAQS = [
  {
    topic: 'projects',
    q: 'How do I add a new project?',
    a: 'Click “Add Project” at the top of the Dashboard (or “New” on the Project card), enter a name, due date and status, then press Add Project.',
  },
  {
    topic: 'projects',
    q: 'How do I change a project’s status?',
    a: 'In the Project list, click the status label (Pending, Running or Ended). Each click moves it to the next status, and the totals update right away.',
  },
  {
    topic: 'projects',
    q: 'Why is a project marked “Overdue”?',
    a: 'A project is overdue when its due date has passed and it is not Ended yet. Mark it as Ended or pick a new date to clear the warning.',
  },
  {
    topic: 'projects',
    q: 'Can I see only running or pending projects?',
    a: 'Yes. Click the ↗ arrow on any of the stat cards, or a tile under Project Progress, to filter the Project list. Click it again to show everything.',
  },
  {
    topic: 'team',
    q: 'How do I add someone to my team?',
    a: 'Use “Add Member” on the Team Collaboration card. Enter their name, what they are working on and their current status.',
  },
  {
    topic: 'team',
    q: 'How do I update what a teammate is doing?',
    a: 'Click the status label next to their name to cycle between Pending, In Progress and Completed.',
  },
  {
    topic: 'reports',
    q: 'What does Project Analytics show?',
    a: 'The share of planned tasks completed each day. Switch between This week and Last week, and hover a bar to see the exact value.',
  },
  {
    topic: 'reports',
    q: 'How is Project Progress calculated?',
    a: 'It divides your projects by status: Completed (Ended), In Progress (Running) and Pending, as a share of all projects.',
  },
  {
    topic: 'account',
    q: 'Where is my data stored?',
    a: 'In this browser. Use Settings → Data & Privacy to export a backup or import it on another device.',
  },
  {
    topic: 'account',
    q: 'How do I change my name or email?',
    a: 'Go to Settings → My Profile, edit your details and press Save changes. The header updates straight away.',
  },
  {
    topic: 'account',
    q: 'How do I turn off the pop-up messages?',
    a: 'Go to Settings → Notifications and switch off “Pop-up messages”.',
  },
]

const SHORTCUTS = [
  { keys: ['Ctrl', 'F'], mac: ['⌘', 'F'], action: 'Search projects and team' },
  { keys: ['Esc'], action: 'Clear search or close a window' },
  { keys: ['Enter'], action: 'Submit the open form' },
  { keys: ['Tab'], action: 'Move to the next button or field' },
]

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)

export default function HelpPage() {
  const { state, notify } = useDashboard()
  const [query, setQuery] = useState('')
  const [topic, setTopic] = useState('all')
  const [open, setOpen] = useState(null)
  const [ticket, setTicket] = useState({ subject: 'question', message: '' })
  const [error, setError] = useState('')

  const q = query.trim().toLowerCase()
  const faqs = FAQS.filter(
    (f) =>
      (topic === 'all' || f.topic === topic) &&
      (!q || f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q)),
  )

  const sendTicket = (e) => {
    e.preventDefault()
    if (ticket.message.trim().length < 10) {
      setError('Please describe the problem in at least 10 characters.')
      return
    }
    setTicket({ subject: 'question', message: '' })
    notify(`Thanks! We’ll reply to ${state.profile.email} within 24 hours.`)
  }

  return (
    <div className="help">
      <div className="help-hero">
        <h2>How can we help?</h2>
        <label className="help-search">
          <SearchIcon size={18} />
          <input
            type="search"
            placeholder="Search questions, e.g. “status”"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      </div>

      <div className="topic-grid">
        {TOPICS.map(({ key, label, icon: Icon, text }) => (
          <button
            key={key}
            type="button"
            className={`topic-card ${topic === key ? 'on' : ''}`}
            aria-pressed={topic === key}
            onClick={() => setTopic(topic === key ? 'all' : key)}
          >
            <span className="topic-icon">
              <Icon size={20} />
            </span>
            <strong>{label}</strong>
            <span>{text}</span>
          </button>
        ))}
      </div>

      <div className="help-columns">
        <section className="card">
          <div className="card-head">
            <h3 className="card-title">Frequently asked questions</h3>
            {topic !== 'all' && (
              <button type="button" className="link-btn" onClick={() => setTopic('all')}>
                Show all
              </button>
            )}
          </div>
          {faqs.length === 0 ? (
            <p className="empty">No answers match “{query}”. Try another word or contact us below.</p>
          ) : (
            <ul className="faq-list">
              {faqs.map((f) => {
                const isOpen = open === f.q
                return (
                  <li key={f.q} className={isOpen ? 'open' : ''}>
                    <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : f.q)}>
                      <span>{f.q}</span>
                      <span className="faq-sign" aria-hidden="true">
                        {isOpen ? '−' : '+'}
                      </span>
                    </button>
                    {isOpen && <p>{f.a}</p>}
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        <div className="help-side">
          <section className="card">
            <h3 className="card-title">Keyboard shortcuts</h3>
            <ul className="shortcut-list">
              {SHORTCUTS.map((s) => (
                <li key={s.action}>
                  <span>{s.action}</span>
                  <span className="keys">
                    {(isMac && s.mac ? s.mac : s.keys).map((k) => (
                      <kbd key={k}>{k}</kbd>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <form className="card contact-card" onSubmit={sendTicket} noValidate>
            <h3 className="card-title">Still need help?</h3>
            <p className="muted">Send us a message and our support team will get back to you.</p>
            <label className="field">
              Topic
              <select value={ticket.subject} onChange={(e) => setTicket((t) => ({ ...t, subject: e.target.value }))}>
                <option value="question">General question</option>
                <option value="bug">Report a problem</option>
                <option value="feature">Suggest a feature</option>
                <option value="account">Account &amp; billing</option>
              </select>
            </label>
            <label className="field">
              Message
              <textarea
                rows={4}
                maxLength={1000}
                value={ticket.message}
                placeholder="Tell us what happened…"
                onChange={(e) => {
                  setTicket((t) => ({ ...t, message: e.target.value }))
                  setError('')
                }}
              />
              {error && <span className="field-error">{error}</span>}
            </label>
            <button type="submit" className="btn btn-primary btn-block">
              Send message
            </button>
            <p className="field-hint">
              Or email <strong>support@donezo.app</strong> · Mon–Fri, 9 am – 6 pm
            </p>
          </form>
        </div>
      </div>

      <p className="app-version">Donezo v1.0.0 · Last updated Nov 2026</p>
    </div>
  )
}
