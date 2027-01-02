import { useAppDispatch } from '@/app/hooks'
import { showToast } from '@/@noctua.core/components/toast/toastSlice'
import type { GraphModel } from '@/features/gocam/models/cam'
import { getNoctuaErrorMessage } from '@/features/gocam/slices/modelApiSlice'
import { setSelection } from '@/features/pathway/slices/viewSlice'
import type { Operation } from '../services/operations'
import { closeEditDialog } from '../slices/editSlice'
import type { SaveError } from '../slices/saveApiSlice'
import { useSaveModelMutation } from '../slices/saveApiSlice'

/** Why a save failed, and what that means for the model. */
export const getSaveErrorMessage = (error: SaveError) =>
  error.isUndoFailed
    ? `${getNoctuaErrorMessage(error)} Undoing it failed too, so Noctua may hold part of the change. Reload the model before trying again.`
    : getNoctuaErrorMessage(error)

/** Save a change to one model, then close the dialog and select what was changed. */
export const useSave = () => {
  const dispatch = useAppDispatch()
  const [saveModel, { isLoading, error, reset }] = useSaveModelMutation()

  const save = async (
    model: GraphModel,
    operations: Operation[],
    getSelection: (saved: GraphModel) => string[]
  ) => {
    if (operations.length > 0) {
      const { data } = await saveModel({ modelId: model.id, operations })
      if (!data) return
      dispatch(setSelection(getSelection(data)))
      dispatch(showToast({ message: 'Saved.' }))
    }
    dispatch(closeEditDialog())
  }
  return {
    save,
    isSaving: isLoading,
    errorMessage: error && getSaveErrorMessage(error as SaveError),
    clearError: reset,
  }
}
