import type React from 'react'
import SimpleDialog from '@/@noctua.core/components/dialog/SimpleDialog'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { previewModel, selectPreviewedModelId } from '../slices/modelDialogsSlice'
import ModelPreview from './ModelPreview'

/** The preview of an open model, in a popup of its own. */
const ModelPreviewDialog: React.FC = () => {
  const dispatch = useAppDispatch()
  const modelId = useAppSelector(selectPreviewedModelId)

  return (
    <SimpleDialog
      open={modelId !== null}
      onClose={() => dispatch(previewModel(null))}
      title="Model"
      size="sm"
      tall
    >
      <div className="p-6">{modelId && <ModelPreview modelId={modelId} />}</div>
    </SimpleDialog>
  )
}

export default ModelPreviewDialog
