import type React from 'react'
import type { ReactNode } from 'react'
import { useState } from 'react'
import { Button, Select } from '@mantine/core'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import SimpleDialog from '@/@noctua.core/components/dialog/SimpleDialog'
import { selectAuthUser } from '@/features/auth/slices/authSlice'
import { useReloadModel } from '@/features/gocam/hooks/useReloadModel'
import type { GraphModel } from '@/features/gocam/models/cam'
import { selectChangedModelIds } from '@/features/gocam/slices/changesSlice'
import { useGetGroupsQuery } from '@/features/users/slices/groupsApiSlice'
import { closeEditDialog } from '../slices/editSlice'

export const CHANGED_MESSAGE = 'This model may have changed in Noctua. Reload it before saving.'

export const Notice: React.FC<{ children: ReactNode }> = ({ children }) => (
  <div className="rounded-lg bg-accent-100 px-3 py-2 text-[13px] leading-relaxed">{children}</div>
)

export const GroupNotice: React.FC<{ model: GraphModel }> = ({ model }) => {
  const user = useAppSelector(selectAuthUser)
  const { data: groups = [] } = useGetGroupsQuery()
  const isMember = user?.groups?.some(({ id }) => model.groupIds.includes(id))
  if (isMember || model.groupIds.length === 0) return null
  const names = model.groupIds.map(id => groups.find(group => group.id === id)?.label ?? id)
  return <Notice>This model belongs to another group: {names.join(', ')}</Notice>
}

interface EditFrameProps {
  title: string
  /** The model that will be changed. Null while the curator has to choose one. */
  model: GraphModel | null
  /** The models to choose from. Left out when there is no choice. */
  models?: GraphModel[]
  onChooseModel?: (modelId: string) => void
  onSave: () => void
  saveLabel?: string
  saveColor?: string
  isSaving: boolean
  errorMessage?: string
  /** Called with the model after it was read again. */
  onReload: (model: GraphModel) => void
  size?: 'sm' | 'md'
  children: ReactNode
}

/** What every dialog that changes one model has in common. */
const EditFrame: React.FC<EditFrameProps> = ({
  title,
  model,
  models = [],
  onChooseModel,
  onSave,
  saveLabel = 'Save',
  saveColor,
  isSaving,
  errorMessage,
  onReload,
  size = 'md',
  children,
}) => {
  const dispatch = useAppDispatch()
  const isChanged = useAppSelector(selectChangedModelIds).includes(model?.id ?? '')
  const reloadModel = useReloadModel()
  const [isReloading, setIsReloading] = useState(false)
  const reload = async (modelId: string) => {
    setIsReloading(true)
    const fresh = await reloadModel(modelId)
    setIsReloading(false)
    if (fresh) onReload(fresh)
  }
  const close = () => {
    if (!isSaving) dispatch(closeEditDialog())
  }

  return (
    <SimpleDialog open onClose={close} title={title} size={size} tall preventBackdropClose>
      <div className="flex flex-col gap-3 p-4">
        {models.length > 1 ? (
          <Select
            size="xs"
            label="Model"
            placeholder="Choose a model"
            data={models.map(({ id, title }) => ({ value: id, label: title || id }))}
            value={model?.id ?? null}
            onChange={id => id && onChooseModel?.(id)}
            allowDeselect={false}
          />
        ) : (
          <p className="rounded-lg bg-canvas px-3 py-2 text-[13px]">
            <span className="text-ink-soft">Model:</span> <b>{model?.title || model?.id}</b>
          </p>
        )}
        {model && <GroupNotice model={model} />}
        {children}
      </div>
      <div className="sticky bottom-0 z-10 flex items-center justify-end gap-2 border-t border-line bg-white px-4 py-3">
        <div className="mr-auto text-sm text-red-700" role="alert">
          {errorMessage ? `Couldn't save. ${errorMessage}` : isChanged && CHANGED_MESSAGE}
        </div>
        {model && isChanged && (
          <Button
            variant="light"
            loading={isReloading}
            disabled={isSaving}
            onClick={() => reload(model.id)}
          >
            Reload
          </Button>
        )}
        <Button variant="default" onClick={close} disabled={isSaving}>
          Cancel
        </Button>
        <Button
          onClick={onSave}
          color={saveColor}
          loading={isSaving}
          disabled={!model || isChanged}
        >
          {saveLabel}
        </Button>
      </div>
    </SimpleDialog>
  )
}

export default EditFrame
