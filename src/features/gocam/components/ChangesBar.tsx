import type React from 'react'
import { Button } from '@mantine/core'
import { useAppSelector } from '@/app/hooks'
import { useReloadModel } from '../hooks/useReloadModel'
import type { GraphModel } from '../models/cam'
import { selectChangedModelIds } from '../slices/changesSlice'

/** Says which open models may have changed elsewhere. */
const ChangesBar: React.FC<{ models: GraphModel[] }> = ({ models }) => {
  const reload = useReloadModel()
  const changedModelIds = useAppSelector(selectChangedModelIds)
  const changed = models.filter(({ id }) => changedModelIds.includes(id))
  if (changed.length === 0) return null

  // One at a time, to protect the Noctua server.
  const reloadAll = async () => {
    for (const { id } of changed) await reload(id)
  }

  return (
    <div
      role="status"
      className="relative z-10 max-h-32 shrink-0 overflow-y-auto rounded-xl bg-accent-100 px-4 py-2.5 text-[13px] shadow-panel"
    >
      <div className="flex items-center gap-2">
        May have changed in Noctua since this page read them:
        {changed.length > 1 && (
          <Button size="compact-xs" onClick={reloadAll}>
            Reload all
          </Button>
        )}
      </div>
      <ul>
        {changed.map(({ id, title }) => (
          <li key={id} className="flex items-center gap-2 py-0.5">
            {title || id}
            <Button size="compact-xs" variant="default" onClick={() => reload(id)}>
              Reload
            </Button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default ChangesBar
