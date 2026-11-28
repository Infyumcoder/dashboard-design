import { useEffect, useState } from 'react'
import { PauseIcon, PlayIcon, StopIcon } from '../Icons'
import { useDashboard } from '../../store/DashboardContext'

const START = 1 * 3600 + 24 * 60 + 8 // 01:24:08

const format = (total) => {
  const h = String(Math.floor(total / 3600)).padStart(2, '0')
  const m = String(Math.floor((total % 3600) / 60)).padStart(2, '0')
  const s = String(total % 60).padStart(2, '0')
  return `${h}:${m}:${s}`
}

export default function TimeTracker() {
  const { notify } = useDashboard()
  const [seconds, setSeconds] = useState(START)
  const [running, setRunning] = useState(true)

  useEffect(() => {
    if (!running) return undefined
    const id = setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => clearInterval(id)
  }, [running])

  const stop = () => {
    if (seconds > 0) notify(`Time logged: ${format(seconds)}`)
    setRunning(false)
    setSeconds(0)
  }

  return (
    <div className="card time-tracker">
      <h3 className="card-title">Time Tracker</h3>
      <p className="timer">{format(seconds)}</p>
      <div className="timer-actions">
        <button
          type="button"
          className="timer-btn play"
          onClick={() => setRunning((r) => !r)}
          aria-label={running ? 'Pause' : 'Start'}
        >
          {running ? <PauseIcon /> : <PlayIcon />}
        </button>
        <button type="button" className="timer-btn stop" onClick={stop} aria-label="Stop">
          <StopIcon />
        </button>
      </div>
    </div>
  )
}
