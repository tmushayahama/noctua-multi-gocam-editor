import type React from 'react'
import type { RefObject } from 'react'
import { useState } from 'react'
import { Button, Menu } from '@mantine/core'
import { IoChevronDown } from 'react-icons/io5'
import { useAppDispatch } from '@/app/hooks'
import { showToast } from '@/@noctua.core/components/toast/toastSlice'
import type { GraphModel } from '@/features/gocam/models/cam'
import { getGraphFile, getSharedTable } from '@/features/gocam/services/exportServices'
import { countShared } from '@/features/gocam/services/joinServices'
import type { CamCanvas, DrawnGraph } from '../graph/camCanvas'
import { useGraphOptions } from '../hooks/useGraphOptions'

const download = (content: Blob, name: string) => {
  const url = URL.createObjectURL(content)
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  URL.revokeObjectURL(url)
}

interface ExportMenuProps {
  graph: DrawnGraph
  /** The models in the graph. */
  models: GraphModel[]
  canvasRef: RefObject<CamCanvas | null>
}

/** Saves what is drawn as a file. */
const ExportMenu: React.FC<ExportMenuProps> = ({ graph, models, canvasRef }) => {
  const dispatch = useAppDispatch()
  const { joinRule } = useGraphOptions()
  const [isExporting, setIsExporting] = useState(false)

  const exportPicture = async (getPicture: (canvas: CamCanvas) => Promise<Blob>, name: string) => {
    if (!canvasRef.current) return
    setIsExporting(true)
    try {
      download(await getPicture(canvasRef.current), name)
    } catch {
      dispatch(showToast({ message: "Couldn't export the picture.", severity: 'error' }))
    }
    setIsExporting(false)
  }
  const exportText = (text: string, type: string, name: string) =>
    download(new Blob([text], { type }), name)

  return (
    <Menu position="bottom-end">
      <Menu.Target>
        <Button
          size="xs"
          variant="default"
          disabled={graph.activities.length === 0}
          loading={isExporting}
          rightSection={<IoChevronDown />}
        >
          Export
        </Button>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Item onClick={() => exportPicture(canvas => canvas.toPng(), 'gocam-models.png')}>
          Picture (PNG)
        </Menu.Item>
        <Menu.Item onClick={() => exportPicture(canvas => canvas.toSvg(), 'gocam-models.svg')}>
          Picture (SVG)
        </Menu.Item>
        <Menu.Divider />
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
