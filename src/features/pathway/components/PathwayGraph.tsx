import type React from 'react'
import { useEffect, useRef } from 'react'
import { useLoadedModels } from '@/features/gocam/hooks/useLoadedModels'
import { joinModels } from '@/features/gocam/services/joinServices'
import { CamCanvas } from '../graph/camCanvas'

/** The open models, drawn as one graph. */
const PathwayGraph: React.FC = () => {
  const { models, isLoading } = useLoadedModels()
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<CamCanvas | null>(null)

  useEffect(() => {
    if (!containerRef.current) return
    const canvas = new CamCanvas(containerRef.current)
    canvasRef.current = canvas
    return () => canvas.destroy()
  }, [])

  // Once, when the last model is in, so the graph doesn't jump with each one.
  useEffect(() => {
    if (!isLoading) canvasRef.current?.draw(joinModels(models))
  }, [models, isLoading])

  return (
    <div className="relative min-w-0 flex-1 overflow-hidden bg-white">
      <div className="absolute inset-0 select-none" ref={containerRef} />
      {isLoading && (
        <p className="absolute top-3 left-3 rounded border border-gray-300 bg-white px-2 py-1 text-sm">
          Loading models...
        </p>
      )}
    </div>
  )
}

export default PathwayGraph
