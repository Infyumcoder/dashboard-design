import { useDashboard } from '../../../store/DashboardContext'
import Toggle from './Toggle'

const GROUPS = [
  {
    title: 'Email',
    items: [
      { key: 'emailAssigned', title: 'Task assigned to me', description: 'When someone gives you a new task.' },
      { key: 'emailStatus', title: 'Project status changes', description: 'When a project you follow moves to Running or Ended.' },
      { key: 'emailWeekly', title: 'Weekly summary', description: 'A short report of your team’s progress every Monday.' },
    ],
  },
  {
    title: 'In the app',
    items: [
      { key: 'appMentions', title: 'Mentions', description: 'When a teammate mentions you in a comment.' },
      { key: 'appMeetings', title: 'Meeting reminders', description: '10 minutes before a meeting starts.' },
      { key: 'toasts', title: 'Pop-up messages', description: 'Small confirmations at the bottom of the screen, like “Project added”.' },
    ],
  },
]

export default function NotificationsSection() {
  const { state, dispatch, notify } = useDashboard()
  const prefs = state.settings.notifications

  const update = (key, on) => {
    dispatch({ type: 'updateSettings', section: 'notifications', values: { [key]: on } })
    if (key === 'toasts' && on) notify('Pop-up messages are on', { force: true })
  }

  return (
    <div className="settings-section">
      <div className="section-head">
        <h2>Notifications</h2>
        <p>Choose what you hear about and where. Changes are saved automatically.</p>
      </div>

      {GROUPS.map((group) => (
        <div className="sub-card" key={group.title}>
          <h3>{group.title}</h3>
          {group.items.map((item) => (
            <Toggle
              key={item.key}
              id={`notif-${item.key}`}
              title={item.title}
              description={item.description}
              checked={prefs[item.key]}
              onChange={(on) => update(item.key, on)}
            />
          ))}
        </div>
      ))}
    </div>
  )
}
