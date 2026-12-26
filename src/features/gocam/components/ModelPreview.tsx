import type React from 'react'
import { Fragment, useMemo } from 'react'
import { Loader } from '@mantine/core'
import { TbExternalLink } from 'react-icons/tb'
import { useAppSelector } from '@/app/hooks'
import { ENVIRONMENT } from '@/@noctua.core/data/constants'
import { parameterize } from '@/features/auth/authServices'
import { selectBaristaToken } from '@/features/auth/slices/authSlice'
import { useGraphOptions } from '@/features/pathway/hooks/useGraphOptions'
import { getStateColor } from '../data/stateColors'
import { useLoadedModels } from '../hooks/useLoadedModels'
import { useUserNames } from '../hooks/useUserNames'
import { ActivityType } from '../models/cam'
import { getModelIds } from '../services/copies'
import { getBoxLabel, joinModels } from '../services/joinServices'
import { getTermLabel } from '../services/unitFields'
import { getModelErrorMessage, useGetModelQuery } from '../slices/modelApiSlice'
import { useGetModelSummaryQuery } from '../slices/modelSearchApiSlice'
import { useGetSpeciesNamesQuery } from '../slices/speciesApiSlice'
import { UnitName } from './ModelColors'
import ModelSketch from './ModelSketch'

/** A model before it is opened: who made it, what is in it, and what it shares with the open ones. */
const ModelPreview: React.FC<{ modelId: string }> = ({ modelId }) => {
  const { joinRule } = useGraphOptions()
  const { models: openModels } = useLoadedModels()
  const { currentData: model, error } = useGetModelQuery(modelId)
  const { currentData: summary } = useGetModelSummaryQuery(modelId)
  const { data: speciesNames = {} } = useGetSpeciesNamesQuery()
  const { getContributorNames, getGroupNames } = useUserNames()
  const baristaToken = useAppSelector(selectBaristaToken)

  const others = useMemo(() => openModels.filter(({ id }) => id !== modelId), [openModels, modelId])
  const graph = useMemo(() => model && joinModels([model], joinRule), [model, joinRule])
  const shared = useMemo(
    () =>
      model && others.length > 0
        ? joinModels([...others, model], joinRule).activities.filter(({ activities }) => {
            const modelIds = getModelIds(activities)
            return modelIds.length > 1 && modelIds.includes(modelId)
          })
        : [],
    [model, others, joinRule, modelId]
  )
  const sharedUids = useMemo(
    () => new Set(shared.flatMap(({ activities }) => activities.map(({ uid }) => uid))),
    [shared]
  )
  const sharedUnits = shared.filter(({ type }) => type === ActivityType.ACTIVITY)

  const title = model?.title || summary?.title || modelId
  const state = model?.state ?? summary?.state
  const people = getContributorNames(summary?.contributors ?? [])
  const groups = getGroupNames(summary?.groups ?? model?.groupIds ?? [])
  const units = graph?.activities.filter(({ type }) => type === ActivityType.ACTIVITY) ?? []
  const editorUrl = `${ENVIRONMENT.workbenchUrl}noctua-visual-pathway-editor?${parameterize({
    model_id: modelId,
    barista_token: baristaToken,
  })}`

  return (
    <article className="flex flex-col gap-4 text-[13px]" aria-label={`Preview of ${title}`}>
      <header>
        <h3 className="font-display text-xl leading-tight font-bold break-words">{title}</h3>
        <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-ink-soft">
          {state && (
            <span className="flex items-center gap-1.5">
              <span className={`h-2 w-2 rounded-full ${getStateColor(state)}`} />
              {state}
            </span>
          )}
          {summary?.date && <span>{summary.date}</span>}
          <i>{model?.speciesIds.map(id => speciesNames[id] ?? id).join(', ')}</i>
        </p>
        {(people.length > 0 || groups.length > 0) && (
          <p className="mt-1">
            {people.join(', ')}
            {people.length > 0 && groups.length > 0 && ' · '}
            <span className="text-ink-soft">{groups.join(', ')}</span>
          </p>
        )}
      </header>
      {error ? (
        <p className="text-red-700">{getModelErrorMessage(error)}</p>
      ) : !graph ? (
        <p className="flex items-center gap-2 text-ink-soft">
          <Loader type="dots" size={24} />
          Loading the model...
        </p>
      ) : (
        <>
          {others.length > 0 &&
            (sharedUnits.length > 0 ? (
              <p className="rounded-xl border border-accent-600 bg-accent-100 px-3.5 py-2.5 leading-snug">
                <b>
                  Shares {sharedUnits.length} {sharedUnits.length === 1 ? 'unit' : 'units'}
                </b>{' '}
                with the {openModels.length > others.length ? 'other ' : ''}open models:{' '}
                {sharedUnits.map((box, index) => (
                  <Fragment key={box.uid}>
                    {index > 0 && ', '}
                    <UnitName label={getBoxLabel(box)} />
                  </Fragment>
                ))}
              </p>
            ) : (
              <p className="rounded-xl bg-canvas px-3.5 py-2.5">
                Shares no units with the {openModels.length > others.length ? 'other ' : ''}open
                models.
              </p>
            ))}
          {graph.activities.length > 0 && (
            <div className="rounded-2xl border border-line bg-canvas/60 p-3">
              <ModelSketch graph={graph} sharedUids={sharedUids} className="max-h-72" />
            </div>
          )}
          <section>
            <h4 className="font-display text-base font-bold">
              {units.length} {units.length === 1 ? 'unit' : 'units'}
            </h4>
            <ul className="mt-1.5 flex flex-col gap-1.5">
              {units.map(box => (
                <li key={box.uid} className="leading-snug">
                  <b>
                    <UnitName label={getBoxLabel(box)} />
                  </b>{' '}
                  <span className="text-ink-soft">{getTermLabel(box.activities[0].rootNode)}</span>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
      <a
        className="flex items-center gap-1 font-medium text-primary-600"
        href={editorUrl}
        target="_blank"
        rel="noreferrer"
      >
        Open in Visual Pathway Editor <TbExternalLink aria-hidden="true" />
      </a>
    </article>
  )
}

export default ModelPreview
