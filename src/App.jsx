import { useState } from 'react'
import Sidebar from './components/Sidebar/Sidebar'
import Header from './components/Header/Header'
import Dashboard from './components/Dashboard/Dashboard'
import Page from './components/Pages/Pages'
import Modal from './components/common/Modal'
import Toast from './components/common/Toast'
import { LogoIcon } from './components/Icons'
import { useDashboard } from './store/DashboardContext'
import './App.css'

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [page, setPage] = useState('Dashboard')
  const [confirmLogout, setConfirmLogout] = useState(false)
  const [loggedIn, setLoggedIn] = useState(true)
  const { state } = useDashboard()
  const firstName = state.profile.name.split(' ')[0] || 'there'

  const navigate = (name) => {
    setPage(name)
    setSidebarOpen(false)
    document.querySelector('.app-main > .dashboard')?.scrollTo({ top: 0 })
  }

  if (!loggedIn) {
    return (
      <div className="logged-out">
        <div className="logged-out-card">
          <LogoIcon size={44} />
          <h2>You're logged out</h2>
          <p>See you soon, {firstName}!</p>
          <button
            type="button"
            className="btn btn-primary btn-block"
            onClick={() => {
              setLoggedIn(true)
              setPage('Dashboard')
            }}
          >
            Log in again
          </button>
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="app-shell">
        <Sidebar
          open={sidebarOpen}
          page={page}
          onNavigate={navigate}
          onLogout={() => {
            setSidebarOpen(false)
            setConfirmLogout(true)
          }}
        />
        {sidebarOpen && <div className="backdrop" onClick={() => setSidebarOpen(false)} />}

        <div className="app-main">
          <Header
            onMenuClick={() => setSidebarOpen(true)}
            onNavigate={navigate}
          />
          {page === 'Dashboard' ? <Dashboard onNavigate={navigate} /> : <Page name={page} />}
        </div>
      </div>

      {confirmLogout && (
        <Modal title="Log out?" onClose={() => setConfirmLogout(false)}>
          <p className="modal-text">You'll need to log in again to see your dashboard.</p>
          <div className="form-actions">
            <button type="button" className="btn btn-outline" onClick={() => setConfirmLogout(false)}>
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setConfirmLogout(false)
                setLoggedIn(false)
              }}
            >
              Log out
            </button>
          </div>
        </Modal>
      )}

      <Toast />
    </>
  )
}

export default App
