import type React from 'react'
import { TbBookmarks, TbSearch } from 'react-icons/tb'
import { ActionIcon } from '@mantine/core'
import { useAppDispatch } from '@/app/hooks'
import { openPicker } from '../slices/modelDialogsSlice'

/** In the top bar: looks like a search field, and opens the popup to choose models. */
const ModelPickerButtons: React.FC = () => {
  const dispatch = useAppDispatch()

  return (
    <div className="flex w-full max-w-xl items-center gap-2">
      <button
        type="button"
        className="flex h-9 min-w-0 flex-1 items-center gap-2.5 rounded-full bg-white px-3.5 text-left text-sm text-ink-soft hover:bg-primary-50"
        onClick={() => dispatch(openPicker('search'))}
      >
        <TbSearch size={17} className="shrink-0 text-accent-700" aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate">
          <b className="font-bold text-ink">Find models</b> by gene, term, curator, group or title
        </span>
        <kbd className="hidden shrink-0 rounded-md bg-canvas px-1.5 py-0.5 text-xs text-ink-soft min-[1300px]:inline">
          Ctrl K
        </kbd>
      </button>
      <ActionIcon
        size={36}
        radius="xl"
        className="bg-white/15 text-white hover:bg-white/25"
        aria-label="Saved lists"
        title="Saved lists"
        onClick={() => dispatch(openPicker('lists'))}
      >
        <TbBookmarks size={18} />
      </ActionIcon>
    </div>
  )
}

export default ModelPickerButtons
