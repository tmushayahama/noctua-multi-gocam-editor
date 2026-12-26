import type React from 'react'
import { useState } from 'react'
import { Button, TextInput } from '@mantine/core'
import { useAppDispatch } from '@/app/hooks'
import { showToast } from '@/@noctua.core/components/toast/toastSlice'
import { useSavedLists } from '../hooks/useSavedLists'
import type { ListedModel } from '../models/savedList'

interface SaveListFormProps {
  models: ListedModel[]
  /** The join options, layout and viewer to keep with them, as in the page address. */
  view?: string
  onSaved?: () => void
}

/** Asks for a name and saves these models under it. */
const SaveListForm: React.FC<SaveListFormProps> = ({ models, view, onSaved }) => {
  const dispatch = useAppDispatch()
  const { lists, saveList } = useSavedLists()
  const [text, setText] = useState('')
  const name = text.trim()
  const isTaken = lists.some(list => list.name === name)

  return (
    <form
      className="flex items-start gap-2"
      onSubmit={event => {
        event.preventDefault()
        saveList(name, models, view)
        dispatch(showToast({ message: `Saved "${name}".` }))
        setText('')
        onSaved?.()
      }}
    >
      <TextInput
        className="flex-1"
        aria-label="Name of the list"
        placeholder="Name of the list"
        description={isTaken ? 'There is a list with this name.' : undefined}
        inputWrapperOrder={['input', 'description']}
        value={text}
        onChange={event => setText(event.currentTarget.value)}
      />
      <Button
        type="submit"
        color={isTaken ? 'red' : 'primary'}
        disabled={!name || models.length === 0}
      >
        {isTaken ? 'Replace it' : 'Save'}
      </Button>
    </form>
  )
}

export default SaveListForm
