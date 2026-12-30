import type React from 'react'
import { useEffect, useMemo, useState } from 'react'
import { Button, Checkbox, CloseButton, SegmentedControl, TextInput } from '@mantine/core'
import { TbArrowDown, TbArrowUp, TbDownload, TbSearch } from 'react-icons/tb'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { downloadFile } from '@/@noctua.core/utils/downloadFile'
import { ModelBeads, ModelCell, UnitName } from '@/features/gocam/components/ModelColors'
import { useOpenModels } from '@/features/gocam/hooks/useOpenModels'
import type { GraphModel } from '@/features/gocam/models/cam'
import { ActivityType } from '@/features/gocam/models/cam'
import { getModelIds } from '@/features/gocam/services/copies'
import { getFullTable, getReferences, getTerms } from '@/features/gocam/services/exportServices'
import { getDisagreement } from '@/features/gocam/services/joinChecks'
import type { JoinedActivity } from '@/features/gocam/services/joinServices'
import { findBoxes, getBoxLabel } from '@/features/gocam/services/joinServices'
import { splitName } from '@/features/gocam/services/names'
import { getSteps } from '@/features/gocam/services/traceServices'
import { getTermKey, getTermLabel, UNIT_FIELDS } from '@/features/gocam/services/unitFields'
import type { DrawnGraph } from '../graph/camCanvas'
import { useTrace } from '../hooks/useTrace'
import { selectSelectedUids, selectTrace, setSelection, setTrace } from '../slices/viewSlice'
import { Molecule, Protein } from './CellShapes'

const FIELDS = ['function', 'process', 'location', 'cellType'] as const
type TableField = (typeof FIELDS)[number]

type Column = 'name' | TableField | 'from' | 'to' | 'references' | 'models'

const COLUMNS: { key: Column; label: string; width: string; isMolecule: boolean }[] = [
  { key: 'name', label: 'Name', width: 'min-w-44 max-w-56', isMolecule: true },
  { key: 'models', label: 'Models', width: 'min-w-24', isMolecule: true },
  { key: 'function', label: UNIT_FIELDS.function, width: 'min-w-44', isMolecule: false },
  { key: 'process', label: UNIT_FIELDS.process, width: 'min-w-44', isMolecule: false },
  { key: 'location', label: UNIT_FIELDS.location, width: 'min-w-32', isMolecule: true },
  { key: 'cellType', label: UNIT_FIELDS.cellType, width: 'min-w-36', isMolecule: true },
  { key: 'from', label: 'Comes from', width: 'min-w-32', isMolecule: true },
  { key: 'to', label: 'Leads to', width: 'min-w-32', isMolecule: true },
  { key: 'references', label: 'References', width: 'min-w-20', isMolecule: true },
]

/** More numbers than this don't fit in a row. */
const MAX_NUMBERED = 5

interface Row {
  box: JoinedActivity
  modelIds: string[]
  /** What the cells say, as separate values. */
  cells: Record<Column, string[]>
  /** Fields for which the models, or copies in a model, give different terms. */
  disagreements: Partial<Record<TableField, string>>
  /** All of it, in small letters. */
  text: string
}

const unique = (values: string[]) => [...new Set(values)]

const getRows = (graph: DrawnGraph, models: GraphModel[]): Row[] => {
  const names = new Map(graph.activities.map(box => [box.uid, splitName(getBoxLabel(box)).name]))
  const steps = getSteps(graph)
  const stepsTo = Map.groupBy(steps, ({ to }) => to)
  const stepsFrom = Map.groupBy(steps, ({ from }) => from)
  const titles = new Map(models.map(({ id, title }) => [id, title ?? id]))
  return graph.activities.map(box => {
    const modelIds = getModelIds(box.activities)
    const getLabels = (field: TableField) =>
      getTerms(box, field).map(({ node }) => getTermLabel(node))
    const cells: Row['cells'] = {
      name: [getBoxLabel(box)],
      function: getLabels('function'),
      process: getLabels('process'),
      location: getLabels('location'),
      cellType: getLabels('cellType'),
      from: unique((stepsTo.get(box.uid) ?? []).map(({ from }) => names.get(from)!)),
      to: unique((stepsFrom.get(box.uid) ?? []).map(({ to }) => names.get(to)!)),
      references: getReferences(box),
      models: modelIds.map(id => titles.get(id) ?? id),
    }
    const ids = box.activities.flatMap(({ nodes }) => nodes.map(getTermKey))
    return {
      box,
      modelIds,
      cells,
      disagreements: Object.fromEntries(
        FIELDS.flatMap(field => {
          const disagreement = getDisagreement(box, field)
          return disagreement ? [[field, disagreement]] : []
        })
      ),
      text: [...Object.values(cells).flat(), ...ids].join('\n').toLowerCase(),
    }
  })
}

const isCounted = (column: Column) => column === 'references' || column === 'models'

/** Empty cells come last, whatever the direction. */
const compare = (a: Row, b: Row, column: Column, isDescending: boolean) => {
  const [first, second] = [a.cells[column], b.cells[column]]
  if (first.length === 0 || second.length === 0) return second.length - first.length
  const order = isCounted(column)
    ? first.length - second.length
    : first.join().localeCompare(second.join(), undefined, { numeric: true })
  return isDescending ? -order : order
}

const getFocusText = (trace: ReturnType<typeof selectTrace>, selected: JoinedActivity[]) => {
  const [first] = selected.map(getBoxLabel)
  if (trace === 'path') return 'Only the way between the two selected.'
  return trace === 'upstream'
    ? `Only ${first} and what leads to it.`
    : `Only ${first} and what it leads to.`
}

interface UnitTableProps {
  graph: DrawnGraph
  models: GraphModel[]
}

/** Every unit or molecule of the graph in a row. */
const UnitTable: React.FC<UnitTableProps> = ({ graph, models }) => {
  const dispatch = useAppDispatch()
  const { modelIds: openIds } = useOpenModels()
  const selectedUids = useAppSelector(selectSelectedUids)
  const trace = useAppSelector(selectTrace)
  const { focus } = useTrace(graph)
  const [type, setType] = useState(ActivityType.ACTIVITY)
  const [text, setText] = useState('')
  const [isShared, setIsShared] = useState(false)
  const [isDiffering, setIsDiffering] = useState(false)
  const [sort, setSort] = useState<{ column: Column; isDescending: boolean }>({
    column: 'name',
    isDescending: false,
  })

  const allRows = useMemo(() => getRows(graph, models), [graph, models])
  const selected = findBoxes(graph, selectedUids)
  const query = text.trim().toLowerCase()
  const matching = allRows.filter(
    ({ box, modelIds, disagreements, text }) =>
      text.includes(query) &&
      (!isShared || modelIds.length > 1) &&
      (!isDiffering || Object.keys(disagreements).length > 0) &&
      (!focus || focus.uids.has(box.uid))
  )
  const rows = matching
    .filter(({ box }) => box.type === type)
    .toSorted(
      (a, b) => compare(a, b, sort.column, sort.isDescending) || compare(a, b, 'name', false)
    )
  const columns = COLUMNS.filter(({ isMolecule }) => type === ActivityType.ACTIVITY || isMolecule)
  const count = (kind: ActivityType) => matching.filter(({ box }) => box.type === kind).length

  // Something that was found in the search can be in the other table.
  const selectedType = selected.length === 1 ? selected[0].type : null
  const [shownType, setShownType] = useState(selectedType)
  if (selectedType !== shownType) {
    setShownType(selectedType)
    if (selectedType) setType(selectedType)
  }
  const [selectedUid] = selected.map(({ uid }) => uid)
  useEffect(() => {
    document.getElementById(`row ${selectedUid}`)?.scrollIntoView({ block: 'nearest' })
  }, [selectedUid, type])

  const select = (uid: string, isAdding: boolean) => {
    const uids = selected.map(box => box.uid)
    const others = uids.filter(other => other !== uid)
    if (!isAdding) return dispatch(setSelection([uid]))
    dispatch(setSelection(uids.includes(uid) ? others : [...uids, uid]))
  }

  return (
    <section
      aria-label="Table"
      className="relative z-10 flex min-h-0 flex-1 flex-col overflow-hidden rounded-[26px] bg-white shadow-panel"
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line p-3">
        <SegmentedControl
          size="xs"
          aria-label="Rows"
          value={type}
          onChange={value => setType(value as ActivityType)}
          data={[
            { value: ActivityType.ACTIVITY, label: `Units ${count(ActivityType.ACTIVITY)}` },
            { value: ActivityType.MOLECULE, label: `Molecules ${count(ActivityType.MOLECULE)}` },
          ]}
        />
        <TextInput
          className="min-w-40 flex-1"
          aria-label="Filter the table"
          placeholder="Filter by name, term, ID or reference"
          leftSection={<TbSearch />}
          value={text}
          onChange={event => setText(event.currentTarget.value)}
        />
        <Checkbox
          size="xs"
          label="Shared"
          checked={isShared}
          onChange={event => setIsShared(event.currentTarget.checked)}
        />
        <Checkbox
          size="xs"
          label="Models differ"
          checked={isDiffering}
          onChange={event => setIsDiffering(event.currentTarget.checked)}
        />
        <Button
          variant="default"
          leftSection={<TbDownload />}
          disabled={rows.length === 0}
          onClick={() =>
            downloadFile(
              new Blob(
                [
                  getFullTable(
                    rows.map(({ box }) => box),
                    models
                  ),
                ],
                { type: 'text/tab-separated-values' }
              ),
              type === ActivityType.ACTIVITY ? 'units.tsv' : 'molecules.tsv'
            )
          }
        >
          Download
        </Button>
        {focus && (
          <p className="flex w-full items-center gap-1 text-[13px]">
            {getFocusText(trace, selected)}
            <CloseButton
              size="xs"
              aria-label="Show all rows"
              onClick={() => dispatch(setTrace(null))}
            />
          </p>
        )}
      </div>
      <div className="min-h-0 flex-1 overflow-auto">
        <table className="w-full border-separate border-spacing-0 text-left text-[13px] leading-snug">
          <thead>
            <tr>
              {columns.map(({ key, label, width }) => {
                const isSorted = sort.column === key
                const Icon = sort.isDescending ? TbArrowDown : TbArrowUp
                return (
                  <th
                    key={key}
                    scope="col"
                    aria-sort={
                      isSorted ? (sort.isDescending ? 'descending' : 'ascending') : undefined
                    }
                    className={`sticky top-0 border-x-0 border-b border-line bg-white p-0 ${width} ${key === 'name' ? 'left-0 z-20' : 'z-10'}`}
                  >
                    <button
                      type="button"
                      className="flex w-full items-center gap-1 px-3 py-2 text-xs font-bold whitespace-nowrap text-ink-soft hover:text-ink"
                      onClick={() =>
                        setSort({
                          column: key,
                          // The most first, for what is counted.
                          isDescending: isSorted ? !sort.isDescending : isCounted(key),
                        })
                      }
                    >
                      {label}
                      {isSorted && <Icon aria-hidden="true" />}
                    </button>
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ box, modelIds, cells, disagreements }) => {
              const isSelected = selected.includes(box)
              const background = isSelected ? 'bg-primary-50' : 'bg-white group-hover:bg-canvas'
              return (
                <tr
                  key={box.uid}
                  id={`row ${box.uid}`}
                  aria-selected={isSelected}
                  className="group cursor-pointer scroll-mt-10 align-top"
                  onClick={event => select(box.uid, event.shiftKey)}
                >
                  {columns.map(({ key }) => {
                    // Lines at the top: a name covers the bottom of the one before it.
                    const className = `border-x-0 border-t border-line px-3 py-2 group-first:border-t-0 ${background}`
                    if (key === 'name') {
                      return (
                        <th
                          key={key}
                          scope="row"
                          className={`sticky left-0 z-[5] font-normal ${className}`}
                        >
                          {/* The row takes the click. This is for the keyboard. */}
                          <button type="button" className="flex items-start gap-2 text-left">
                            {box.type === ActivityType.MOLECULE ? (
                              <Molecule className="h-5 w-5" />
                            ) : (
                              <Protein
                                label={cells.name[0]}
                                isShared={modelIds.length > 1}
                                className="h-5 w-5"
                              />
                            )}
                            <span className="min-w-0 font-bold break-words text-ink">
                              <UnitName label={cells.name[0]} />
                            </span>
                          </button>
                        </th>
                      )
                    }
                    if (key === 'models') {
                      return (
                        <td key={key} className={className} title={cells.models.join('\n')}>
                          {modelIds.length > MAX_NUMBERED ? (
                            <span className="flex flex-wrap items-center gap-1.5">
                              {modelIds.length} models
                              <ModelBeads modelIds={modelIds} />
                            </span>
                          ) : (
                            <span className="flex gap-1">
                              {modelIds.map(id => (
                                <ModelCell key={id} index={openIds.indexOf(id)} />
                              ))}
                            </span>
                          )}
                        </td>
                      )
                    }
                    if (key === 'references') {
                      return (
                        <td
                          key={key}
                          className={`tabular-nums ${className}`}
                          title={cells.references.join('\n')}
                        >
                          {cells.references.length || <span className="text-ink-soft">None</span>}
                        </td>
                      )
                    }
                    const disagreement = key in disagreements && disagreements[key as TableField]
                    return (
                      <td key={key} className={className}>
                        <span className="line-clamp-3" title={cells[key].join('\n')}>
                          {cells[key].join(', ')}
                        </span>
                        {disagreement && (
                          <span className="mt-1 inline-block rounded-full bg-accent-200 px-2 text-[11px] leading-4 font-medium text-[#6b4400]">
                            {disagreement}
                          </span>
                        )}
                      </td>
                    )
                  })}
                </tr>
              )
            })}
          </tbody>
        </table>
        {rows.length === 0 && <p className="p-4 text-sm text-ink-soft">Nothing found.</p>}
      </div>
    </section>
  )
}

export default UnitTable
