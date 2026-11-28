import {
  LogoIcon,
  DashboardIcon,
  TasksIcon,
  CalendarIcon,
  AnalyticsIcon,
  TeamIcon,
  SettingsIcon,
  HelpIcon,
  LogoutIcon,
} from '../Icons'
import { useDashboard } from '../../store/DashboardContext'
import './Sidebar.css'

const menuItems = [
  { label: 'Dashboard', icon: DashboardIcon },
  { label: 'Tasks', icon: TasksIcon, badge: true },
  { label: 'Calendar', icon: CalendarIcon },
  { label: 'Analytics', icon: AnalyticsIcon },
  { label: 'Team', icon: TeamIcon },
]

const generalItems = [
  { label: 'Settings', icon: SettingsIcon },
  { label: 'Help', icon: HelpIcon },
]

function NavItem({ item, active, badge, onClick }) {
  const Icon = item.icon
  return (
    <li>
      <button
        type="button"
        className={`nav-item ${active ? 'active' : ''}`}
        aria-current={active ? 'page' : undefined}
        onClick={onClick}
      >
        <Icon size={20} />
        <span>{item.label}</span>
        {badge && <span className="nav-badge">{badge}</span>}
      </button>
    </li>
  )
}

export default function Sidebar({ open, page, onNavigate, onLogout }) {
  const { stats, notify } = useDashboard()
  const openTasks = stats.running + stats.pending
  const taskBadge = openTasks > 99 ? '99+' : String(openTasks)

  const renderItem = (item) => (
    <NavItem
      key={item.label}
      item={item}
      active={page === item.label}
      badge={item.badge && openTasks > 0 ? taskBadge : null}
      onClick={() => onNavigate(item.label)}
    />
  )

  return (
    <aside className={`sidebar ${open ? 'open' : ''}`}>
      <button type="button" className="sidebar-logo" onClick={() => onNavigate('Dashboard')}>
        <LogoIcon />
        <span>Donezo</span>
      </button>

      <nav>
        <p className="nav-title">Menu</p>
        <ul>{menuItems.map(renderItem)}</ul>

        <p className="nav-title">General</p>
        <ul>
          {generalItems.map(renderItem)}
          <li>
            <button type="button" className="nav-item" onClick={onLogout}>
              <LogoutIcon size={20} />
              <span>Logout</span>
            </button>
          </li>
        </ul>
      </nav>

      <div className="app-promo">
        <div className="app-promo-icon">
          <LogoIcon size={18} />
        </div>
        <h4>
          Download our <br /> Mobile App
        </h4>
        <p>Get easy in another way</p>
        <button type="button" onClick={() => notify('The Donezo mobile app is coming soon!')}>
          Download
        </button>
      </div>
    </aside>
  )
}
