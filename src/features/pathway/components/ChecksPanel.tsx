import type React from 'react'
import { useState } from 'react'
import { UnitName } from '@/features/gocam/components/ModelColors'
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

  if (checks.length === 0) return <p className="text-[13px] text-ink-soft">Nothing to check.</p>
  return (
    <>
      <div className="mb-3 flex flex-wrap gap-1.5">
        {[...counts].map(([reason, count]) => (
          <button
            key={reason}
            type="button"
            aria-pressed={reason === filter}
            className={`rounded-full px-2.5 py-1 text-xs font-medium ${
              reason === filter ? 'bg-primary-500 text-white' : 'bg-canvas hover:bg-line'
            }`}
            onClick={() => setChosenReason(reason === filter ? null : reason)}
          >
            {reason} ({count})
          </button>
        ))}
      </div>
      <ul className="-mx-2">
        {shown.map(({ uid, label, reasons, note, boxUids }) => (
          <li key={uid}>
            <button
              type="button"
              className="w-full rounded-lg px-2 py-2 text-left hover:bg-canvas"
              onClick={() => onShow(boxUids)}
            >
              <span className="block text-[13px] font-medium break-words">
                <UnitName label={label} />
              </span>
              <span className="block text-xs text-ink-soft">
                {boxUids.length > 1 && `${boxUids.length} boxes. `}
                {reasons.join(', ')}
                {note && `: ${note}`}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}

export default ChecksPanel
