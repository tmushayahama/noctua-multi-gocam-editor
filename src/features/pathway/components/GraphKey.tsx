import type React from 'react'
import type { ReactNode } from 'react'
import { useState } from 'react'
import { SegmentedControl, Switch } from '@mantine/core'
import { TbChevronDown } from 'react-icons/tb'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import type { ColorBy, DrawnGraph } from '../graph/camCanvas'
import type { LineEnd } from '../graph/relationStyles'
import { getUsedStyles, LINE_ENDS } from '../graph/relationStyles'
import { useGraphOptions } from '../hooks/useGraphOptions'
import { Molecule, Protein } from './CellShapes'
import {
  CHEMICAL_LINK_COLOR,
  getModelBead,
  NEAR_MISS_COLOR,
  NO_CELL_COLOR,
  PROTEIN_LINK_COLOR,
  SHARED_COLOR,
  SINGLE_COLOR,
} from '../graph/colors'
import {
  selectColorBy,
  selectHidesUnlinkedUnits,
  selectSharedOnly,
  selectShowsChemicalLinks,
  selectShowsNearMisses,
  selectShowsProteinLinks,
  selectShowsTerms,
  setColorBy,
  setHidesUnlinkedUnits,
  setSharedOnly,
  setShowsChemicalLinks,
  setShowsNearMisses,
  setShowsProteinLinks,
  setShowsTerms,
} from '../slices/viewSlice'

/** Lower than this, the open key would leave too little room for the list of models. */
const HIGH_PAGE = 930

interface LineSampleProps {
  color: string
  end?: LineEnd
  line?: 'solid' | 'dashed' | 'dotted'
}

const DASHES = { solid: 'none', dashed: '5 3', dotted: '0.1 4.5' }

const LineSample: React.FC<LineSampleProps> = ({ color, end, line = 'solid' }) => (
  <svg width="32" height="12" className="shrink-0" aria-hidden="true">
    <path
      d="M2 6H29"
      stroke={color}
      strokeWidth="2.25"
      strokeDasharray={DASHES[line]}
      strokeLinecap={line === 'dotted' ? 'round' : 'butt'}
    />
    {end && <path d={LINE_ENDS[end]} transform="translate(31 6) scale(-0.68 0.68)" fill={color} />}
  </svg>
)

const Swatch: React.FC<{ color: string }> = ({ color }) => (
  <span className="mx-1.5 h-3 w-3.5 shrink-0 rounded-sm" style={{ background: color }} />
)

const Circle: React.FC<{ color: string }> = ({ color }) => (
  <span className="mx-1.5 h-3.5 w-3.5 shrink-0 rounded-full" style={{ background: color }} />
)

const Beads: React.FC<{ count: number }> = ({ count }) => (
  <span className="flex w-8 shrink-0 justify-center gap-0.5" aria-hidden="true">
    {Array.from({ length: count }, (_, index) => (
      <span
        key={index}
        className="h-[7px] w-[7px] rounded-full"
        style={{ background: getModelBead(index) }}
      />
    ))}
  </span>
)

const Item: React.FC<{ sample: ReactNode; children: ReactNode }> = ({ sample, children }) => (
  <li className="flex items-center gap-2">
    {sample}
    {children}
  </li>
)

interface ToggleProps {
  label: string
  title: string
  sample?: ReactNode
  isOn: boolean
  onChange: (isOn: boolean) => void
}

const Toggle: React.FC<ToggleProps> = ({ label, title, sample, isOn, onChange }) => (
  <Switch
    size="xs"
    labelPosition="left"
    title={title}
    classNames={{ body: 'justify-between', labelWrapper: 'flex-1' }}
    label={
      <span className="flex items-center gap-2">
        {sample}
        {label}
      </span>
    }
    checked={isOn}
    onChange={event => onChange(event.currentTarget.checked)}
  />
)

interface GraphKeyProps {
  graph: DrawnGraph
}

/** What the colors and lines mean, and which of them are drawn. */
const GraphKey: React.FC<GraphKeyProps> = ({ graph }) => {
  const dispatch = useAppDispatch()
  const { view, layout } = useGraphOptions()
  const isModelNetwork = view === 'network' && layout === 'models'
  const isCell = view === 'cell'
  const showsTerms = useAppSelector(selectShowsTerms)
  const colorBy = useAppSelector(selectColorBy)
  const sharedOnly = useAppSelector(selectSharedOnly)
  const hidesUnlinkedUnits = useAppSelector(selectHidesUnlinkedUnits)
  const showsChemicalLinks = useAppSelector(selectShowsChemicalLinks)
  const showsProteinLinks = useAppSelector(selectShowsProteinLinks)
  const showsNearMisses = useAppSelector(selectShowsNearMisses)
  const relationStyles = getUsedStyles(graph.edges.map(({ id }) => id))
  const [isOpen, setIsOpen] = useState(() => window.innerHeight >= HIGH_PAGE)

  return (
    <section
      aria-label="Key"
      className="flex min-h-14 flex-col rounded-[26px] bg-white text-[13px] shadow-panel"
    >
      <button
        type="button"
        className="flex w-full shrink-0 items-center justify-between px-5 py-3.5 font-display text-xl font-bold"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
      >
        Key
        <TbChevronDown className={`transition-transform ${isOpen ? '' : 'rotate-180'}`} />
      </button>
      {isOpen && (
        <div className="flex min-h-0 flex-col gap-2.5 overflow-y-auto px-5 pb-4">
          {!isModelNetwork && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <p className="text-ink-soft">
                {view === 'network' ? 'Color circles by' : 'Color boxes by'}
              </p>
              <SegmentedControl
                size="xs"
                className="flex-1"
                aria-label="Color boxes by"
                value={!isCell && colorBy === 'shared' ? 'default' : colorBy}
                onChange={value => dispatch(setColorBy(value as ColorBy))}
                data={
                  isCell
                    ? [
                        { value: 'default', label: 'Default' },
                        { value: 'shared', label: 'Shared' },
                        { value: 'model', label: 'Model' },
                      ]
                    : [
                        { value: 'default', label: 'Shared' },
                        { value: 'model', label: 'Model' },
                      ]
                }
              />
            </div>
          )}
          <ul
            className={
              isCell || isModelNetwork
                ? 'grid grid-cols-2 gap-x-3 gap-y-2'
                : 'flex flex-wrap justify-between gap-x-2 gap-y-1'
            }
          >
            {isModelNetwork && (
              <>
                <Item sample={<Circle color={getModelBead(0)} />}>A model</Item>
                <Item sample={<LineSample color={SHARED_COLOR} />}>What they share</Item>
              </>
            )}
            {isCell && colorBy === 'shared' && (
              <>
                <Item sample={<Swatch color={SHARED_COLOR} />}>In several models</Item>
                <Item sample={<Swatch color={SINGLE_COLOR} />}>In one model</Item>
              </>
            )}
            {!isModelNetwork && (
              <>
                <Item sample={<Protein label="GNAT1" className="mx-0.5 h-5.5 w-5.5" />}>Unit</Item>
                <Item sample={<Molecule className="mx-1 h-4.5 w-4.5" />}>Molecule</Item>
                {isCell ? (
                  <>
                    <Item sample={<Beads count={3} />}>Its models</Item>
                    <Item
                      sample={
                        <span
                          className="mx-1 h-3 w-4.5 shrink-0 rounded-full border-2 border-dashed"
                          style={{ borderColor: NO_CELL_COLOR }}
                        />
                      }
                    >
                      No cell type
                    </Item>
                  </>
                ) : (
                  colorBy !== 'model' && (
                    <Item sample={<Protein label="" isShared className="mx-0.5 h-5.5 w-5.5" />}>
                      Shared
                    </Item>
                  )
                )}
              </>
            )}
          </ul>
          {!isModelNetwork && relationStyles.length > 0 && (
            <ul aria-label="Relations" className="flex flex-col gap-0.5 border-t border-line pt-2">
              {relationStyles.map(({ label, color, isDashed, end }) => (
                <Item
                  key={label}
                  sample={
                    <LineSample color={color.line} line={isDashed ? 'dashed' : 'solid'} end={end} />
                  }
                >
                  {label}
                </Item>
              ))}
            </ul>
          )}
          <div className="flex flex-col gap-1.5 border-t border-line pt-2.5">
            <Toggle
              label="Chemical links"
              title="Made in one model and used in another"
              sample={<LineSample color={CHEMICAL_LINK_COLOR.line} line="dotted" end="arrow" />}
              isOn={showsChemicalLinks}
              onChange={isOn => dispatch(setShowsChemicalLinks(isOn))}
            />
            <Toggle
              label="Protein links"
              title="Active in one model, and an input or part of a complex in another"
              sample={<LineSample color={PROTEIN_LINK_COLOR.line} line="dotted" end="arrow" />}
              isOn={showsProteinLinks}
              onChange={isOn => dispatch(setShowsProteinLinks(isOn))}
            />
            <Toggle
              label="Near-misses"
              title="Boxes with the same enabler and function that the join options keep apart"
              sample={<LineSample color={NEAR_MISS_COLOR.line} line="dotted" />}
              isOn={showsNearMisses}
              onChange={isOn => dispatch(setShowsNearMisses(isOn))}
            />
            <Toggle
              label="Shared only"
              title="Leaves out everything that is in one model"
              sample={<Beads count={2} />}
              isOn={sharedOnly}
              onChange={isOn => dispatch(setSharedOnly(isOn))}
            />
            <Toggle
              label="Hide unconnected units"
              title="Keeps what models share or what links them, and what a relation joins to it"
              sample={<span className="w-8" />}
              isOn={hidesUnlinkedUnits}
              onChange={isOn => dispatch(setHidesUnlinkedUnits(isOn))}
            />
            {view === 'boxes' && (
              <Toggle
                label="All terms"
                title="Also shows process, location and the other terms in the boxes"
                sample={<span className="w-8" />}
                isOn={showsTerms}
                onChange={isOn => dispatch(setShowsTerms(isOn))}
              />
            )}
          </div>
        </div>
      )}
    </section>
  )
}

export default GraphKey
