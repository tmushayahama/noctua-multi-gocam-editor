import type React from 'react'
import { useState } from 'react'
import { Button, Textarea } from '@mantine/core'
import { useOpenModels } from '../hooks/useOpenModels'
import { parseModelIds } from '../services/addressParams'
import ModelRow from './ModelRow'
import RelatedModels from './RelatedModels'
import SpeciesNotice from './SpeciesNotice'

const ModelsPanel: React.FC = () => {
  const { modelIds, addModels, removeModel } = useOpenModels()
  const [text, setText] = useState('')
  const enteredIds = parseModelIds(text)

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    addModels(enteredIds)
    setText('')
  }

  return (
    <aside className="flex h-full w-80 shrink-0 flex-col border-r border-gray-300 bg-white">
      <form className="flex flex-col gap-2 border-b border-gray-300 p-3" onSubmit={handleSubmit}>
        <Textarea
          label="Model IDs"
          description="Separated by spaces, commas or new lines"
          rows={3}
          value={text}
          onChange={event => setText(event.currentTarget.value)}
        />
        <Button type="submit" className="self-end" disabled={enteredIds.length === 0}>
          Open
        </Button>
      </form>
      <h2 className="px-3 pt-3 pb-1 text-sm font-bold">Models ({modelIds.length})</h2>
      <SpeciesNotice />
      {modelIds.length === 0 ? (
        <p className="px-3 text-sm text-gray-600">No models open.</p>
      ) : (
        <ul className="min-h-0 flex-1 overflow-y-auto">
          {modelIds.map((modelId, index) => (
            <ModelRow
              key={modelId}
              modelId={modelId}
              index={index}
              onRemove={() => removeModel(modelId)}
            />
          ))}
        </ul>
      )}
      <div className="mt-auto border-t border-gray-300 p-3">
        <RelatedModels />
      </div>
    </aside>
  )
}

export default ModelsPanel
