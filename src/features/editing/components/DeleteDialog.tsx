import type React from 'react'
import type { ReactNode } from 'react'
import type { GraphModel } from '@/features/gocam/models/cam'
import { useSave } from '../hooks/useSave'
import type { Operation } from '../services/operations'
import EditFrame from './EditFrame'

interface DeleteDialogProps {
  title: string
  model: GraphModel
  operations: Operation[]
  /** What stays selected: the same unit or relation of the other models. */
  remainingUids: string[]
  children: ReactNode
}

const DeleteDialog: React.FC<DeleteDialogProps> = ({
  title,
  model,
  operations,
  remainingUids,
  children,
}) => {
  const { save, isSaving, errorMessage, clearError } = useSave()
  return (
    <EditFrame
      title={title}
      model={model}
      onSave={() => save(model, operations, () => remainingUids)}
      saveLabel="Delete"
      saveColor="red"
      isSaving={isSaving}
      errorMessage={errorMessage}
      onReload={clearError}
      size="sm"
    >
      <div className="text-sm">{children}</div>
    </EditFrame>
  )
}

export default DeleteDialog
