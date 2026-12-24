import type React from 'react'
import { Button } from '@mantine/core'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import type { GraphModel } from '../models/cam'
import { selectChangedModelIds } from '../slices/changesSlice'
import { modelApi } from '../slices/modelApiSlice'

/** Says which open models were changed elsewhere. */
const ChangesBar: React.FC<{ models: GraphModel[] }> = ({ models }) => {
  const dispatch = useAppDispatch()
  const changedModelIds = useAppSelector(selectChangedModelIds)
  const changed = models.filter(({ id }) => changedModelIds.includes(id))
  if (changed.length === 0) return null

  const reload = (modelId: string) =>
    dispatch(
      modelApi.endpoints.getModel.initiate(modelId, { forceRefetch: true, subscribe: false })
    )
  return (
    <div
      role="status"
      className="relative z-10 max-h-32 shrink-0 overflow-y-auto rounded-xl bg-accent-100 px-4 py-2.5 text-[13px] shadow-panel"
    >
      Changed in Noctua by someone else or in another window:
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
