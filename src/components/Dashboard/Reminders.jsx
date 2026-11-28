import { useEffect, useState } from 'react'
import { VideoIcon } from '../Icons'
import { useDashboard } from '../../store/DashboardContext'

const reminders = [
  { title: 'Meeting with Arc Company', time: '02.00 pm - 04.00 pm' },
  { title: 'Sprint Planning with Team', time: '04.30 pm - 05.30 pm' },
  { title: 'Design Review: Dashboard', time: '10.00 am - 11.00 am' },
]

const mmss = (sec) =>
  `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`

export default function Reminders() {
  const { notify } = useDashboard()
  const [index, setIndex] = useState(0)
  const [startedAt, setStartedAt] = useState(null)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (!startedAt) return undefined
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [startedAt])

  const current = reminders[index]
  const elapsed = startedAt ? Math.max(0, Math.floor((now - startedAt) / 1000)) : 0

  const toggleMeeting = () => {
    if (startedAt) {
      notify(`Meeting ended after ${mmss(elapsed)}`)
      setStartedAt(null)
      setIndex((i) => (i + 1) % reminders.length) // move on to the next reminder
    } else {
      const t = Date.now()
      setStartedAt(t)
      setNow(t)
      notify(`Started: ${current.title}`)
    }
  }

  return (
    <div className="card reminders">
      <div className="card-head">
        <h3 className="card-title">Reminders</h3>
        <div className="reminder-dots" role="tablist" aria-label="Reminders">
          {reminders.map((r, i) => (
            <button
              key={r.title}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={r.title}
              className={i === index ? 'on' : ''}
              disabled={Boolean(startedAt)}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>
      </div>
      <h4 className="reminder-title">{current.title}</h4>
      <p className="reminder-time">
        {startedAt ? (
          <span className="live">● Live · {mmss(elapsed)}</span>
        ) : (
          <>Time : {current.time}</>
        )}
      </p>
      <button
        type="button"
        className={`btn btn-block ${startedAt ? 'btn-danger' : 'btn-primary'}`}
        onClick={toggleMeeting}
      >
        <VideoIcon size={18} />
        {startedAt ? 'End Meeting' : 'Start Meeting'}
      </button>
    </div>
  )
}
