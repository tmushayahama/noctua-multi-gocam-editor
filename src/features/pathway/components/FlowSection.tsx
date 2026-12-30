import type React from 'react'
import { Select, UnstyledButton } from '@mantine/core'
import { TbArrowDown, TbArrowUp, TbRoute } from 'react-icons/tb'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { ModelBeads, UnitName } from '@/features/gocam/components/ModelColors'
import { ActivityType } from '@/features/gocam/models/cam'
import { getModelIds } from '@/features/gocam/services/copies'
import type { JoinedActivity } from '@/features/gocam/services/joinServices'
import { getBoxLabel } from '@/features/gocam/services/joinServices'
import { splitName } from '@/features/gocam/services/names'
import type { Direction, TraceStep } from '@/features/gocam/services/traceServices'
import { getTermLabel } from '@/features/gocam/services/unitFields'
import type { DrawnGraph } from '../graph/camCanvas'
import { useTrace } from '../hooks/useTrace'
import { selectTrace, setSelection, setTrace } from '../slices/viewSlice'
import { Molecule, Protein } from './CellShapes'

const DIRECTIONS = [
  { value: 'upstream', label: 'What leads here', Icon: TbArrowUp },
  { value: 'downstream', label: 'What it leads to', Icon: TbArrowDown },
] as const

const count = (amount: number, one: string, many = `${one}s`) =>
  `${amount} ${amount === 1 ? one : many}`

/** "2 units and 1 molecule". */
const countBoxes = (boxes: JoinedActivity[]) => {
  const units = boxes.filter(({ type }) => type === ActivityType.ACTIVITY).length
  const molecules = boxes.length - units
  return [units > 0 && count(units, 'unit'), molecules > 0 && count(molecules, 'molecule')]
    .filter(Boolean)
    .join(' and ')
}

const BoxShape: React.FC<{ box: JoinedActivity }> = ({ box }) =>
  box.type === ActivityType.MOLECULE ? (
    <Molecule className="h-5 w-5" />
  ) : (
    <Protein
      label={getBoxLabel(box)}
      isShared={getModelIds(box.activities).length > 1}
      className="h-5 w-5"
    />
  )

/** `beside` is the other end of the step, when that isn't clear. */
const StepText: React.FC<{ step: TraceStep; beside?: string }> = ({ step, beside }) => (
  <span className="flex items-center gap-1.5 text-xs text-ink-soft">
    <span className="min-w-0 break-words">
      {beside && <b className="font-medium text-ink">{beside}: </b>}
      <span className={step.isLink ? 'italic' : ''}>{step.label}</span>
    </span>
    <ModelBeads modelIds={step.modelIds} />
  </span>
)

interface FlowSectionProps {
  graph: DrawnGraph
  /** Bring boxes into view without selecting them. */
  onLook: (uids: string[]) => void
}

/** For one selected box: what leads to it and what it leads to, across the open models. */
export const FlowSection: React.FC<FlowSectionProps & { box: JoinedActivity }> = ({
  graph,
  box,
  onLook,
}) => {
  const dispatch = useAppDispatch()
  const trace = useAppSelector(selectTrace)
  const reachedBy = useTrace(graph)
  const boxes = new Map(graph.activities.map(box => [box.uid, box]))
  const direction = trace === 'path' ? null : trace
  const reached = direction ? reachedBy[direction] : []

  /** The box before this one, on the way from or to the selected one. */
  const getBeside = ({ from, to }: TraceStep) => {
    const other = splitName(getBoxLabel(boxes.get(direction === 'upstream' ? to : from)!)).name
    return direction === 'upstream' ? `To ${other}` : `From ${other}`
  }

  const toggle = (value: Direction) => {
    if (value === direction) return dispatch(setTrace(null))
    dispatch(setTrace(value))
    onLook([box.uid, ...reachedBy[value].flatMap(({ boxUid, step }) => [boxUid, step.uid])])
  }

  return (
    <section>
      <h3 className="mb-2 font-display text-lg font-bold">Follow the flow</h3>
      <div className="grid grid-cols-2 gap-2">
        {DIRECTIONS.map(({ value, label, Icon }) => {
          const amount = reachedBy[value].length
          return (
            <UnstyledButton
              key={value}
              aria-pressed={value === direction}
              disabled={amount === 0}
              className={`flex flex-col gap-0.5 rounded-xl border px-3 py-2 ${
                value === direction
                  ? 'border-primary-500 bg-primary-50'
                  : amount > 0
                    ? 'border-line hover:bg-canvas'
                    : 'border-line opacity-50'
              }`}
              onClick={() => toggle(value)}
            >
              <span className="flex items-center gap-1 text-xs text-ink-soft">
                <Icon aria-hidden="true" />
                {label}
              </span>
              <span className="font-display text-xl leading-tight font-bold tabular-nums">
                {amount}
              </span>
            </UnstyledButton>
          )
        })}
      </div>
      {reached.length > 0 && (
        <>
          <p className="mt-3 mb-1 text-[13px]">
            {countBoxes(reached.flatMap(({ boxUid }) => boxes.get(boxUid) ?? []))}, nearest first.
            Click one to go there.
          </p>
          <ol className="-mx-2">
            {reached.map(({ boxUid, distance, step }) => (
              <li key={boxUid}>
                <button
                  type="button"
                  className="flex w-full items-start gap-2 rounded-xl px-2 py-1 text-left hover:bg-canvas"
                  onClick={() => onLook([boxUid])}
                >
                  <span
                    className="w-5 shrink-0 pt-0.5 text-right text-xs text-ink-soft tabular-nums"
                    title={count(distance, 'step')}
                  >
                    {distance}
                  </span>
                  <BoxShape box={boxes.get(boxUid)!} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm leading-tight font-medium break-words">
                      <UnitName label={getBoxLabel(boxes.get(boxUid)!)} />
                    </span>
                    <StepText step={step} beside={distance > 1 ? getBeside(step) : undefined} />
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </>
      )}
      <Select
        className="mt-3"
        size="xs"
        aria-label="Find the way to another box"
        placeholder="Find the way to..."
        leftSection={<TbRoute />}
        searchable
        nothingFoundMessage="Nothing found."
        value={null}
        data={graph.activities
          .filter(({ uid }) => uid !== box.uid)
          .map(other => ({
            value: other.uid,
            label:
              other.type === ActivityType.MOLECULE
                ? getBoxLabel(other)
                : `${getBoxLabel(other)}, ${getTermLabel(other.activities[0].rootNode)}`,
          }))
          .toSorted((a, b) => a.label.localeCompare(b.label))}
        onChange={uid => {
          if (!uid) return
          dispatch(setSelection([box.uid, uid]))
          dispatch(setTrace('path'))
        }}
      />
    </section>
  )
}

/** For two selected boxes: the shortest way from one to the other. */
export const WaySection: React.FC<FlowSectionProps & { selected: JoinedActivity[] }> = ({
  graph,
  selected,
  onLook,
}) => {
  const dispatch = useAppDispatch()
  const isOn = useAppSelector(selectTrace) === 'path'
  const { path } = useTrace(graph)
  const boxes = new Map(graph.activities.map(box => [box.uid, box]))
  const [first, second] = selected.map(getBoxLabel)
  const modelCount = new Set(path?.steps.flatMap(({ modelIds }) => modelIds)).size

  return (
    <section>
      <h3 className="mb-1 font-display text-lg font-bold">The way between them</h3>
      {!path ? (
        <p className="text-[13px] text-ink-soft">
          Nothing leads from {first} to {second}, or back, in the open models.
        </p>
      ) : (
        <>
          <p className="mb-2 text-[13px]">
            {getBoxLabel(path.from)} leads to {getBoxLabel(path.to)} in{' '}
            {count(path.steps.length, 'step')}
            {modelCount > 1 && `, across ${modelCount} models`}.
          </p>
          <ol className="flex flex-col">
            {[null, ...path.steps].map(step => {
              const box = boxes.get(step ? step.to : path.from.uid)!
              return (
                <li key={box.uid}>
                  {step && (
                    <div className="ml-2.5 border-l-2 border-line py-1.5 pl-4">
                      <StepText step={step} />
                    </div>
                  )}
                  <button
                    type="button"
                    className="flex w-full items-center gap-2 rounded-lg text-left text-sm font-medium hover:bg-canvas"
                    onClick={() => onLook([box.uid])}
                  >
                    <BoxShape box={box} />
                    <span className="min-w-0 break-words">
                      <UnitName label={getBoxLabel(box)} />
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>
          <UnstyledButton
            aria-pressed={isOn}
            className={`mt-3 w-full rounded-full border px-3 py-1.5 text-center text-xs font-bold ${isOn ? 'border-primary-500 bg-primary-50' : 'border-line hover:bg-canvas'}`}
            onClick={() => {
              dispatch(setTrace(isOn ? null : 'path'))
              if (!isOn) onLook([path.from.uid, ...path.steps.flatMap(({ uid, to }) => [uid, to])])
            }}
          >
            {isOn ? 'Show everything again' : 'Show it in the graph'}
          </UnstyledButton>
        </>
      )}
    </section>
  )
}
