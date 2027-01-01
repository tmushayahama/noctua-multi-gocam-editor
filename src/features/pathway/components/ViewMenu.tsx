import type React from 'react'
import { Button, Menu } from '@mantine/core'
import {
  TbCheck,
  TbChartDots3,
  TbChevronDown,
  TbDna2,
  TbLayoutBoard,
  TbTable,
  TbZoomScan,
} from 'react-icons/tb'
import type { GraphView } from '../graph/graphCanvas'
import { useGraphOptions } from '../hooks/useGraphOptions'

const VIEWS = {
  cards: {
    label: 'Cards',
    description: 'Names from far away, every term when you zoom in',
    Icon: TbZoomScan,
  },
  boxes: {
    label: 'Boxes',
    description: 'Smaller boxes, with lines that go around them',
    Icon: TbLayoutBoard,
  },
  network: {
    label: 'Network',
    description: 'A map of how the models or units connect',
    Icon: TbChartDots3,
  },
  table: {
    label: 'Table',
    description: 'A row for each unit, to sort, filter and download',
    Icon: TbTable,
  },
  cell: {
    label: 'Cell drawing',
    description: 'Units as proteins, cell types with a membrane',
    Icon: TbDna2,
  },
}

/** Changes how the graph is drawn. */
const ViewMenu: React.FC = () => {
  const { view, setView } = useGraphOptions()
  const { label, Icon } = VIEWS[view]

  return (
    <Menu position="bottom-start" width={300}>
      <Menu.Target>
        <Button
          size="xs"
          variant="default"
          aria-label={`View: ${label}`}
          leftSection={<Icon size={15} />}
          rightSection={<TbChevronDown />}
        >
          {label}
        </Button>
      </Menu.Target>
      <Menu.Dropdown>
        {(Object.keys(VIEWS) as GraphView[]).map(name => {
          const { label, description, Icon } = VIEWS[name]
          return (
            <Menu.Item
              key={name}
              leftSection={<Icon size={20} className="text-primary-500" />}
              rightSection={name === view && <TbCheck aria-label="Shown now" />}
              onClick={() => setView(name)}
            >
              <span className="block font-bold">{label}</span>
              <span className="block text-xs text-ink-soft">{description}</span>
            </Menu.Item>
          )
        })}
      </Menu.Dropdown>
    </Menu>
  )
}

export default ViewMenu
