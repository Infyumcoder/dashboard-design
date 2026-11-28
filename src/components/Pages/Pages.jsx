import ProjectList from '../Dashboard/ProjectList'
import TeamCollaboration from '../Dashboard/TeamCollaboration'
import ProjectAnalytics from '../Dashboard/ProjectAnalytics'
import ProjectProgress from '../Dashboard/ProjectProgress'
import TimeTracker from '../Dashboard/TimeTracker'
import Reminders from '../Dashboard/Reminders'
import SettingsPage from './Settings/SettingsPage'
import HelpPage from './Help/HelpPage'
import '../Dashboard/Dashboard.css'

const subtitles = {
  Tasks: 'All your projects in one place. Click a status to change it.',
  Calendar: 'Upcoming meetings and deadlines.',
  Analytics: 'How your team is doing this week.',
  Team: 'Who is working on what.',
  Settings: 'Manage your account and preferences.',
  Help: 'Guides and answers to common questions.',
}

function PageShell({ title, children }) {
  return (
    <main className="dashboard">
      <div className="dashboard-head">
        <div>
          <h1>{title}</h1>
          <p>{subtitles[title]}</p>
        </div>
      </div>
      {children}
    </main>
  )
}

function ComingSoon({ title }) {
  return (
    <div className="card coming-soon">
      <h3 className="card-title">{title} is on the way</h3>
      <p>This section isn't built yet. Use the sidebar to go back to the Dashboard.</p>
    </div>
  )
}

export default function Page({ name }) {
  let content
  switch (name) {
    case 'Tasks':
      content = <ProjectList showAll />
      break
    case 'Team':
      content = <TeamCollaboration />
      break
    case 'Analytics':
      content = (
        <div className="page-grid">
          <ProjectAnalytics />
          <ProjectProgress />
        </div>
      )
      break
    case 'Calendar':
      content = (
        <div className="page-grid">
          <Reminders />
          <TimeTracker />
        </div>
      )
      break
    case 'Settings':
      content = <SettingsPage />
      break
    case 'Help':
      content = <HelpPage />
      break
    default:
      content = <ComingSoon title={name} />
  }
  return <PageShell title={name}>{content}</PageShell>
}
