import type React from 'react'
import { useEffect, useState } from 'react'
import { Button, Switch, Textarea } from '@mantine/core'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import HidePanelButton from '@/app/panels/HidePanelButton'
import {
  keepModels,
  selectHidesUnlinked,
  setHidesUnlinked,
} from '@/features/pathway/slices/viewSlice'
import { MAX_OPEN_MODELS } from '../data/limits'
import { useOpenModels } from '../hooks/useOpenModels'
import { parseModelIds } from '../services/addressParams'
import ModelRow from './ModelRow'
import RelatedModels from './RelatedModels'
import SpeciesNotice from './SpeciesNotice'

interface ModelsPanelProps {
  /** The models without a shared box or a link. */
  unlinkedModelIds: string[]
}

const ModelsPanel: React.FC<ModelsPanelProps> = ({ unlinkedModelIds }) => {
  const dispatch = useAppDispatch()
  const hidesUnlinked = useAppSelector(selectHidesUnlinked)
  const { modelIds, leftOutCount, addModels, removeModel } = useOpenModels()
  const [text, setText] = useState('')
  const enteredIds = parseModelIds(text)

  // Models are also closed by opening a list, or with the browser's Back button.
  useEffect(() => {
    dispatch(keepModels(modelIds))
  }, [dispatch, modelIds])

  const open = () => {
    addModels(enteredIds)
    setText('')
  }

  return (
    <aside className="flex min-h-90 flex-1 flex-col rounded-[26px] bg-white shadow-panel">
      <div className="flex items-center gap-2 px-5 pt-4 pb-3">
        <h2 className="text-xl font-bold">Open models</h2>
        <span className="rounded-full bg-primary-500 px-2.5 py-0.5 text-xs font-bold text-white tabular-nums">
          {modelIds.length}
        </span>
        <HidePanelButton className="-mr-2 ml-auto" />
      </div>
      <form
        className="flex items-start gap-1.5 px-4 pb-4"
        onSubmit={event => {
          event.preventDefault()
          open()
        }}
      >
        <Textarea
          aria-label="Model IDs"
          placeholder="Paste model IDs"
          title="Separated by spaces, commas or new lines"
          className="flex-1"
          autosize
          minRows={1}
          maxRows={6}
          value={text}
          onChange={event => setText(event.currentTarget.value)}
          onKeyDown={event => {
            if (event.key !== 'Enter' || event.shiftKey) return
            event.preventDefault()
            open()
          }}
        />
        <Button type="submit" disabled={enteredIds.length === 0}>
          Open
        </Button>
      </form>
      {leftOutCount > 0 && (
        <p
          role="status"
          className="mx-3 mb-3 rounded-lg bg-accent-100 px-3 py-2 text-xs leading-relaxed"
        >
          At most {MAX_OPEN_MODELS} models can be open together, so the last {leftOutCount} of this
          link {leftOutCount === 1 ? 'is' : 'are'} left out.
        </p>
      )}
      <SpeciesNotice />
      {modelIds.length > 1 && (
        <Switch
          size="xs"
          className="border-t border-line px-5 py-3"
          label="Hide unconnected models"
          checked={hidesUnlinked}
          onChange={event => dispatch(setHidesUnlinked(event.currentTarget.checked))}
        />
      )}
      {modelIds.length > 0 && (
        <ul className="min-h-0 flex-1 overflow-y-auto border-t border-line p-2">
          {modelIds.map((modelId, index) => (
            <ModelRow
              key={modelId}
              modelId={modelId}
              index={index}
              isLeftOut={hidesUnlinked && unlinkedModelIds.includes(modelId)}
              onRemove={() => removeModel(modelId)}
            />
          ))}
        </ul>
      )}
      <div className="mt-auto border-t border-line p-4">
        <RelatedModels />
      </div>
    </aside>
  )
}

export default ModelsPanel
