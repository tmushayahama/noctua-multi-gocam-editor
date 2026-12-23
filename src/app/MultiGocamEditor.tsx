import type React from 'react'
import ModelsPanel from '@/features/gocam/components/ModelsPanel'

/** The page. The canvas will fill the space beside the panel. */
const MultiGocamEditor: React.FC = () => (
  <div className="flex h-full" data-testid="multi-gocam-editor">
    <ModelsPanel />
  </div>
)

export default MultiGocamEditor
