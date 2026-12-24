import type React from 'react'
import { useState } from 'react'
import { Popover, TextInput } from '@mantine/core'
import { TbSearch } from 'react-icons/tb'
import type { JoinedActivity, JoinedGraph } from '@/features/gocam/services/joinServices'
import { getBoxLabel } from '@/features/gocam/services/joinServices'
import { getTermLabel } from '@/features/gocam/services/unitFields'

interface GraphSearchProps {
  graph: JoinedGraph
  onShow: (uids: string[]) => void
}

/** The first term of a box with this text in its name or ID. */
const findTerm = ({ activities }: JoinedActivity, text: string): string | undefined => {
  const node = activities
    .flatMap(({ nodes }) => nodes)
    .find(({ id, label }) => `${label} ${id}`.toLowerCase().includes(text))
  return node && getTermLabel(node)
}

const GraphSearch: React.FC<GraphSearchProps> = ({ graph, onShow }) => {
  const [text, setText] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const query = text.trim().toLowerCase()
  const results = query
    ? graph.activities.flatMap(box => {
        const term = findTerm(box, query)
        return term ? { uid: box.uid, label: getBoxLabel(box), term } : []
      })
    : []

  return (
    <Popover
      opened={isOpen && query !== ''}
      onChange={setIsOpen}
      width={360}
      position="bottom-start"
    >
      <Popover.Target>
        <TextInput
          className="max-w-64 min-w-32 flex-1"
          size="xs"
          aria-label="Search genes and terms"
          placeholder="Search genes and terms"
          leftSection={<TbSearch />}
          value={text}
          onFocus={() => setIsOpen(true)}
          onChange={event => {
            setText(event.currentTarget.value)
            setIsOpen(true)
          }}
        />
      </Popover.Target>
      <Popover.Dropdown p={0}>
        {results.length === 0 ? (
          <p className="px-3 py-2 text-sm text-ink-soft">Nothing found.</p>
        ) : (
          <ul className="max-h-80 overflow-y-auto py-1">
            {results.map(({ uid, label, term }) => (
              <li key={uid}>
                <button
                  type="button"
                  className="w-full px-3 py-1 text-left text-sm hover:bg-canvas"
                  onClick={() => {
                    onShow([uid])
                    setIsOpen(false)
                  }}
                >
                  {label}
                  {term !== label && <span className="block text-xs text-ink-soft">{term}</span>}
                </button>
              </li>
            ))}
          </ul>
        )}
      </Popover.Dropdown>
    </Popover>
  )
}

export default GraphSearch
