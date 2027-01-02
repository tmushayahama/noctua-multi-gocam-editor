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
import type { GraphView, Opening } from '../graph/graphCanvas'
import { useGraphOptions } from '../hooks/useGraphOptions'
import { useOpening } from '../hooks/useOpening'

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

const OPENINGS: Record<Opening, { label: string; description: string }> = {
  auto: {
    label: 'Automatic',
    description: 'Everything, or the busiest part if that is too small to read',
  },
  whole: { label: 'The whole graph', description: 'Everything, however small' },
}

/** Changes how the graph is drawn, and what it opens on. */
const ViewMenu: React.FC = () => {
  const { view, setView } = useGraphOptions()
  const { opening, setOpening } = useOpening()
  const { label, Icon } = VIEWS[view]
  const hasOpening = view !== 'network' && view !== 'table'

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
        {hasOpening && (
          <>
            <Menu.Divider />
            <Menu.Label>When it opens</Menu.Label>
            {(Object.keys(OPENINGS) as Opening[]).map(name => (
              <Menu.Item
                key={name}
                rightSection={name === opening && <TbCheck aria-label="Chosen" />}
                onClick={() => setOpening(name)}
              >
                <span className="block font-bold">{OPENINGS[name].label}</span>
                <span className="block text-xs text-ink-soft">{OPENINGS[name].description}</span>
              </Menu.Item>
            ))}
          </>
        )}
      </Menu.Dropdown>
    </Menu>
  )
}

export default ViewMenu
