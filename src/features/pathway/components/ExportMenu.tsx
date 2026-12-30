import type React from 'react'
import type { RefObject } from 'react'
import { useState } from 'react'
import { Button, Menu } from '@mantine/core'
import { TbChevronDown } from 'react-icons/tb'
import { useAppDispatch } from '@/app/hooks'
import { showToast } from '@/@noctua.core/components/toast/toastSlice'
import type { GraphModel } from '@/features/gocam/models/cam'
import { getGraphFile, getSharedTable } from '@/features/gocam/services/exportServices'
import { countShared } from '@/features/gocam/services/joinServices'
import { downloadFile } from '@/@noctua.core/utils/downloadFile'
import type { DrawnGraph } from '../graph/camCanvas'
import type { GraphCanvas } from '../graph/graphCanvas'
import { useGraphOptions } from '../hooks/useGraphOptions'

interface ExportMenuProps {
  graph: DrawnGraph
  /** The models in the graph. */
  models: GraphModel[]
  canvasRef: RefObject<GraphCanvas | null>
}

/** Saves what is drawn as a file. */
const ExportMenu: React.FC<ExportMenuProps> = ({ graph, models, canvasRef }) => {
  const dispatch = useAppDispatch()
  const { view, joinRule } = useGraphOptions()
  const [isExporting, setIsExporting] = useState(false)

  const exportPicture = async (
    getPicture: (canvas: GraphCanvas) => Promise<Blob> | undefined,
    name: string
  ) => {
    if (!canvasRef.current) return
    setIsExporting(true)
    try {
      const picture = await getPicture(canvasRef.current)
      if (picture) downloadFile(picture, name)
    } catch {
      dispatch(showToast({ message: "Couldn't export the picture.", severity: 'error' }))
    }
    setIsExporting(false)
  }
  const exportText = (text: string, type: string, name: string) =>
    downloadFile(new Blob([text], { type }), name)

  return (
    <Menu position="bottom-end">
      <Menu.Target>
        <Button
          size="xs"
          variant="default"
          disabled={graph.activities.length === 0}
          loading={isExporting}
          rightSection={<TbChevronDown />}
        >
          Export
        </Button>
      </Menu.Target>
      <Menu.Dropdown>
        {view !== 'table' && (
          <Menu.Item onClick={() => exportPicture(canvas => canvas.toPng(), 'gocam-models.png')}>
            Picture (PNG)
          </Menu.Item>
        )}
        {view !== 'network' && view !== 'table' && (
          <Menu.Item onClick={() => exportPicture(canvas => canvas.toSvg?.(), 'gocam-models.svg')}>
            Picture (SVG)
          </Menu.Item>
        )}
        {view !== 'table' && <Menu.Divider />}
        <Menu.Item
          disabled={countShared(graph) === 0}
          onClick={() =>
            exportText(
              getSharedTable(graph, models),
              'text/tab-separated-values',
              'shared-boxes.tsv'
            )
          }
        >
          Table of shared boxes (TSV)
        </Menu.Item>
        <Menu.Item
          onClick={() =>
            exportText(
              getGraphFile(graph, models, joinRule),
              'application/json',
              'joined-graph.json'
            )
          }
        >
          Joined graph, for reading only (JSON)
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  )
}

export default ExportMenu
