import { useState } from 'react'
import ImportModal from './ImportModal'

export default function ImportButton() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button type="button" className="btn btn-outline" onClick={() => setOpen(true)}>
        Import Data
      </button>
      {open && <ImportModal onClose={() => setOpen(false)} />}
    </>
  )
}
