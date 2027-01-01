import type React from 'react'
import { useState } from 'react'
import { ActionIcon, Button, FileButton } from '@mantine/core'
import { Link } from 'react-router-dom'
import { TbDownload, TbFolderOpen, TbTrash } from 'react-icons/tb'
import { useAppDispatch } from '@/app/hooks'
import ConfirmDialog from '@/@noctua.core/components/dialog/ConfirmDialog'
import { showToast } from '@/@noctua.core/components/toast/toastSlice'
import { downloadFile } from '@/@noctua.core/utils/downloadFile'
import { useLoadedModels } from '../hooks/useLoadedModels'
import { useOpenModels } from '../hooks/useOpenModels'
import { getListSearch, useSavedLists } from '../hooks/useSavedLists'
import type { ListedModel } from '../models/savedList'
import { withListParam } from '../services/addressParams'
import { findModelIds, getFileName, getListFile } from '../services/listFile'
import SaveListForm from './SaveListForm'

const downloadList = (name: string, models: ListedModel[]) =>
  downloadFile(
    new Blob([getListFile(models)], { type: 'text/tab-separated-values' }),
    getFileName(name)
  )

const count = (models: unknown[]) => (models.length === 1 ? '1 model' : `${models.length} models`)

/** Keeps lists of models under a name, and exchanges them as files. */
const SavedLists: React.FC<{ onOpened: () => void }> = ({ onOpened }) => {
  const dispatch = useAppDispatch()
  const { modelIds, addModels } = useOpenModels()
  const { models } = useLoadedModels()
  const { lists, openList, deleteList } = useSavedLists()
  const [deletedName, setDeletedName] = useState<string | null>(null)
  const openModels = modelIds.map((id): ListedModel => {
    const model = models.find(model => model.id === id)
    return { id, title: model?.title ?? '', state: model?.state ?? '' }
  })

  const openFile = async (file: File | null) => {
    if (!file) return
    const ids = findModelIds(await file.text())
    if (ids.length === 0) {
      dispatch(showToast({ message: `No model IDs in ${file.name}.`, severity: 'error' }))
      return
    }
    if (addModels(ids)) {
      dispatch(showToast({ message: `Opened ${count(ids)} from ${file.name}.` }))
    }
    onOpened()
  }

  return (
    <div className="grid min-h-0 flex-1 gap-8 overflow-y-auto p-6 md:grid-cols-[20rem_1fr]">
      <div className="flex flex-col gap-6 text-sm">
        <section className="flex flex-col gap-2.5">
          <h3 className="font-display text-lg font-bold">Save the open models</h3>
          <p className="text-ink-soft">
            {openModels.length === 0
              ? 'No models are open.'
              : `${count(openModels)}, with the join options and layout as they are now.`}
          </p>
          <SaveListForm
            models={openModels}
            view={withListParam(window.location.search, 'ids', [])}
          />
          <Button
            variant="default"
            leftSection={<TbDownload size={15} />}
            disabled={openModels.length === 0}
            onClick={() => downloadList('open models', openModels)}
          >
            Download the open models
          </Button>
        </section>
        <section className="flex flex-col gap-2.5">
          <h3 className="font-display text-lg font-bold">Open a file</h3>
          <p className="text-ink-soft">
            A downloaded list, or any text file with model IDs. They are added to the open models.
          </p>
          <FileButton accept=".tsv,.txt,.csv,text/*" onChange={openFile}>
            {props => (
              <Button {...props} variant="default" leftSection={<TbFolderOpen size={15} />}>
                Choose a file
              </Button>
            )}
          </FileButton>
        </section>
      </div>
      <section>
        <h3 className="font-display text-lg font-bold">Your lists</h3>
        <p className="mt-1 text-sm text-ink-soft">
          Kept in this browser only. To share one, copy the link of its name or download it.
        </p>
        <ul className="mt-3 flex flex-col gap-2">
          {lists.map(list => (
            <li
              key={list.name}
              className="flex items-center gap-3 rounded-2xl border border-line px-4 py-3"
            >
              <div className="min-w-0 flex-1">
                {/* A link, so it can be copied for someone else or opened in a new tab. */}
                <Link
                  className="block truncate font-bold hover:text-primary-600 hover:underline"
                  title={list.name}
                  to={{ search: getListSearch(list) }}
                  onClick={onOpened}
                >
                  {list.name}
                </Link>
                <div className="text-xs text-ink-soft">
                  {count(list.models)} · {new Date(list.savedAt).toLocaleDateString()}
                </div>
              </div>
              <Button
                onClick={() => {
                  openList(list)
                  onOpened()
                }}
              >
                Open
              </Button>
              {modelIds.length > 0 && (
                <Button
                  variant="default"
                  title="Keeps the open models"
                  onClick={() => {
                    addModels(list.models.map(({ id }) => id))
                    onOpened()
                  }}
                >
                  Add
                </Button>
              )}
              <ActionIcon
                aria-label={`Download ${list.name}`}
                title="Download"
                onClick={() => downloadList(list.name, list.models)}
              >
                <TbDownload />
              </ActionIcon>
              <ActionIcon
                aria-label={`Delete ${list.name}`}
                title="Delete"
                onClick={() => setDeletedName(list.name)}
              >
                <TbTrash />
              </ActionIcon>
            </li>
          ))}
          {lists.length === 0 && (
            <li className="rounded-2xl border border-dashed border-line px-4 py-8 text-center text-sm text-ink-soft">
              No lists yet.
            </li>
          )}
        </ul>
      </section>
      <ConfirmDialog
        open={deletedName !== null}
        onClose={() => setDeletedName(null)}
        onConfirm={() => {
          if (deletedName !== null) deleteList(deletedName)
          setDeletedName(null)
        }}
        title="Delete list"
        message={`Delete "${deletedName}"? The models stay in Noctua.`}
      />
    </div>
  )
}

export default SavedLists
