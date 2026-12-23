import type React from 'react'
import ModelsPanel from '@/features/gocam/components/ModelsPanel'
import PathwayGraph from '@/features/pathway/components/PathwayGraph'

/** The page. */
const MultiGocamEditor: React.FC = () => (
  <div className="flex h-full" data-testid="multi-gocam-editor">
    <ModelsPanel />
    <PathwayGraph />
  </div>
)

export default MultiGocamEditor
