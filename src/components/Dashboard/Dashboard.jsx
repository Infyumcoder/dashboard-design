import { useState } from 'react'
import { PlusIcon } from '../Icons'
import { useDashboard } from '../../store/DashboardContext'
import StatCard from './StatCard'
import ProjectAnalytics from './ProjectAnalytics'
import Reminders from './Reminders'
import ProjectList from './ProjectList'
import TeamCollaboration from './TeamCollaboration'
import ProjectProgress from './ProjectProgress'
import TimeTracker from './TimeTracker'
import AddProjectModal from './AddProjectModal'
import ImportButton from './ImportButton'
import './Dashboard.css'

export default function Dashboard() {
  const { stats, state, dispatch } = useDashboard()
  const [showAddProject, setShowAddProject] = useState(false)

  const cards = [
    { filter: 'all', title: 'Total Projects', value: stats.total, change: 5, note: 'Increased from last month', highlight: true },
    { filter: 'ended', title: 'Ended Projects', value: stats.ended, change: 6, note: 'Increased from last month' },
    { filter: 'running', title: 'Running Projects', value: stats.running, change: 2, note: 'Increased from last month' },
    { filter: 'pending', title: 'Pending Project', value: stats.pending, note: 'On Discuss' },
  ]

  const openFilter = (filter) => {
    // clicking the active card again goes back to the default list
    const next = state.projectFilter === filter ? 'all' : filter
    dispatch({ type: 'setFilter', filter: next })
    document.querySelector('.project-list')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }

  return (
    <main className="dashboard">
      <div className="dashboard-head">
        <div>
          <h1>Dashboard</h1>
          <p>Plan, prioritize, and accomplish your tasks with ease.</p>
        </div>
        <div className="dashboard-actions">
          <button type="button" className="btn btn-primary" onClick={() => setShowAddProject(true)}>
            <PlusIcon size={18} /> Add Project
          </button>
          <ImportButton />
        </div>
      </div>

      <div className="dashboard-grid">
        {cards.map(({ filter, ...card }) => (
          <StatCard
            key={filter}
            {...card}
            active={filter !== 'all' && state.projectFilter === filter}
            onOpen={() => openFilter(filter)}
          />
        ))}

        <div className="area-analytics">
          <ProjectAnalytics />
        </div>
        <div className="area-reminders">
          <Reminders />
        </div>
        <div className="area-projects">
          <ProjectList />
        </div>
        <div className="area-bottom">
          <TeamCollaboration />
          <ProjectProgress />
        </div>
        <div className="area-tracker">
          <TimeTracker />
        </div>
      </div>

      {showAddProject && <AddProjectModal onClose={() => setShowAddProject(false)} />}
    </main>
  )
}
