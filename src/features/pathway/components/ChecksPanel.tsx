import type React from 'react'
import { useState } from 'react'
import type { JoinCheck } from '@/features/gocam/services/joinChecks'

interface ChecksPanelProps {
  checks: JoinCheck[]
  onShow: (uids: string[]) => void
}

/** Units that share an enabler but did not join, and shared boxes that mix different things. */
const ChecksPanel: React.FC<ChecksPanelProps> = ({ checks, onShow }) => {
  const [chosenReason, setChosenReason] = useState<string | null>(null)
  const counts = new Map<string, number>()
  for (const reason of checks.flatMap(({ reasons }) => reasons)) {
    counts.set(reason, (counts.get(reason) ?? 0) + 1)
  }
  // The chosen reason can be gone after a change of options.
  const filter = chosenReason && counts.has(chosenReason) ? chosenReason : null
  const shown = checks.filter(({ reasons }) => !filter || reasons.includes(filter))

  if (checks.length === 0) return <p className="text-sm text-gray-600">Nothing to check.</p>
  return (
    <>
      <div className="mb-3 flex flex-wrap gap-1">
        {[...counts].map(([reason, count]) => (
          <button
            key={reason}
            type="button"
            aria-pressed={reason === filter}
            className={`rounded border px-2 py-0.5 text-xs ${
              reason === filter
                ? 'border-primary-500 bg-primary-500 text-white'
                : 'border-gray-300 hover:bg-gray-100'
            }`}
            onClick={() => setChosenReason(reason === filter ? null : reason)}
          >
            {reason} ({count})
          </button>
        ))}
      </div>
      <ul>
        {shown.map(({ uid, label, reasons, boxUids }) => (
          <li key={uid} className="border-b border-gray-100">
            <button
              type="button"
              className="w-full py-1.5 text-left hover:bg-gray-100"
              onClick={() => onShow(boxUids)}
            >
              <span className="block text-sm break-words">{label}</span>
              <span className="block text-xs text-gray-600">
                {boxUids.length > 1 && `${boxUids.length} boxes. `}
                {reasons.join(', ')}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}

export default ChecksPanel
