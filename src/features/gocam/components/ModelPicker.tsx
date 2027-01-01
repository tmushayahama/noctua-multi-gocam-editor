import type React from 'react'
import { useState } from 'react'
import { Button, Pill, Popover, Tabs } from '@mantine/core'
import { useHotkeys } from '@mantine/hooks'
import { TbBookmarks, TbSearch } from 'react-icons/tb'
import SimpleDialog from '@/@noctua.core/components/dialog/SimpleDialog'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { MAX_OPEN_MODELS } from '../data/limits'
import { useOpenModels } from '../hooks/useOpenModels'
import { useSavedLists } from '../hooks/useSavedLists'
import type { ModelFilter } from '../models/modelFilters'
import { addFilter } from '../models/modelFilters'
import type { ListedModel } from '../models/savedList'
import type { PickerTab } from '../slices/modelDialogsSlice'
import { closePicker, openPicker, selectPickerTab } from '../slices/modelDialogsSlice'
import { useSearchModelsQuery } from '../slices/modelSearchApiSlice'
import FoundModels from './FoundModels'
import ModelFilters from './ModelFilters'
import ModelPreview from './ModelPreview'
import ModelSearchField from './ModelSearchField'
import SavedLists from './SavedLists'
import SaveListForm from './SaveListForm'

const FIRST_PAGE = 25

/** The preview of the chosen model, or of the first one that is found. */
const PickerPreview: React.FC<{
  modelId: string | null
  filters: ModelFilter[]
  isExact: boolean
}> = ({ modelId, filters, isExact }) => {
  const { data } = useSearchModelsQuery({ filters, isExact, limit: FIRST_PAGE })
  const shownId = modelId ?? data?.models[0]?.id
  return shownId ? (
    <ModelPreview key={shownId} modelId={shownId} />
  ) : (
    <p className="text-sm text-ink-soft">Click a model to see what is in it.</p>
  )
}

/** The popup to choose models: search and filters, what is found, and a preview. */
const ModelPicker: React.FC = () => {
  const dispatch = useAppDispatch()
  const tab = useAppSelector(selectPickerTab)
  const { modelIds, addModels } = useOpenModels()
  const { openList } = useSavedLists()
  const [filters, setFilters] = useState<ModelFilter[]>([])
  const [isExact, setIsExact] = useState(false)
  const [chosen, setChosen] = useState<ListedModel[]>([])
  const [previewedId, setPreviewedId] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const room = MAX_OPEN_MODELS - modelIds.length
  const isOverfull = chosen.filter(({ id }) => !modelIds.includes(id)).length > room

  useHotkeys([['mod+K', () => dispatch(openPicker('search'))]])

  const close = () => dispatch(closePicker())
  const changeFilters = (changed: ModelFilter[]) => {
    setFilters(changed)
    setPreviewedId(null)
  }
  const open = (isReplacing: boolean) => {
    if (isReplacing) {
      openList({ models: chosen, view: window.location.search })
    } else addModels(chosen.map(({ id }) => id))
    setChosen([])
    close()
  }

  return (
    <SimpleDialog
      open={tab !== null}
      onClose={close}
      size="xl"
      bodyScroll="none"
      title={
        <Tabs
          value={tab ?? 'search'}
          onChange={value => dispatch(openPicker(value as PickerTab))}
          variant="pills"
          radius="xl"
        >
          <Tabs.List>
            <Tabs.Tab value="search" className="py-2" leftSection={<TbSearch size={16} />}>
              Find models
            </Tabs.Tab>
            <Tabs.Tab value="lists" className="py-2" leftSection={<TbBookmarks size={16} />}>
              Saved lists
            </Tabs.Tab>
          </Tabs.List>
        </Tabs>
      }
    >
      <div className="flex h-[82vh] min-h-0 flex-col">
        {tab === 'lists' ? (
          <SavedLists onOpened={close} />
        ) : (
          <>
            <div className="flex flex-col gap-2.5 border-b border-line px-6 py-4">
              <ModelSearchField
                onChoose={filter => changeFilters(addFilter(filters, filter))}
                onOpenIds={ids => {
                  addModels(ids)
                  close()
                }}
              />
              {(filters.length > 0 || isExact) && (
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <span className="text-ink-soft">Filtered by</span>
                  {filters.map(filter => (
                    <Pill
                      key={`${filter.field} ${filter.value}`}
                      size="md"
                      withRemoveButton
                      className="bg-accent-200 font-medium text-accent-900"
                      // Mantine leaves it out for the keyboard and screen readers.
                      removeButtonProps={{
                        'aria-label': `Remove ${filter.label}`,
                        'aria-hidden': false,
                        tabIndex: 0,
                      }}
                      onRemove={() => changeFilters(filters.filter(other => other !== filter))}
                    >
                      {filter.field === 'title' && 'Title: '}
                      {filter.label}
                    </Pill>
                  ))}
                  {isExact && <span className="text-ink-soft">exact terms only</span>}
                  <Button
                    size="compact-xs"
                    variant="subtle"
                    onClick={() => {
                      changeFilters([])
                      setIsExact(false)
                    }}
                  >
                    Clear all filters
                  </Button>
                </div>
              )}
            </div>
            <div className="flex min-h-0 flex-1">
              <div className="w-72 shrink-0 overflow-y-auto border-r border-line px-5 py-3.5">
                <ModelFilters
                  filters={filters}
                  onChange={changeFilters}
                  isExact={isExact}
                  onExactChange={setIsExact}
                />
              </div>
              <div className="flex min-w-0 flex-1 flex-col">
                <FoundModels
                  key={JSON.stringify([filters, isExact])}
                  filters={filters}
                  isExact={isExact}
                  chosen={chosen}
                  onChosenChange={setChosen}
                  previewedId={previewedId}
                  onPreview={setPreviewedId}
                />
              </div>
              <div className="hidden w-[38%] shrink-0 overflow-y-auto border-l border-line p-6 md:block">
                <PickerPreview modelId={previewedId} filters={filters} isExact={isExact} />
              </div>
            </div>
            <div className="flex items-center gap-2 border-t border-line px-6 py-3 text-sm">
              {chosen.length === 0 ? (
                <span className="text-ink-soft">Tick the models to open together.</span>
              ) : (
                <Popover position="top-start" width={420} radius="lg">
                  <Popover.Target>
                    <Button variant="light">{chosen.length} chosen</Button>
                  </Popover.Target>
                  <Popover.Dropdown className="max-h-80 overflow-y-auto">
                    <ul className="flex flex-col gap-1.5">
                      {chosen.map(({ id, title }) => (
                        <li key={id} className="flex items-start gap-2 text-[13px] leading-snug">
                          <span className="min-w-0 flex-1 break-words">{title || id}</span>
                          <Button
                            size="compact-xs"
                            variant="subtle"
                            aria-label={`Remove ${title || id}`}
                            onClick={() => setChosen(chosen.filter(model => model.id !== id))}
                          >
                            Remove
                          </Button>
                        </li>
                      ))}
                    </ul>
                  </Popover.Dropdown>
                </Popover>
              )}
              {isOverfull ? (
                <span role="status" className="font-medium text-accent-900">
                  {room === 0 ? 'No more fit' : `Only ${room} more ${room === 1 ? 'fits' : 'fit'}`}{' '}
                  next to the {modelIds.length} open ones. At most {MAX_OPEN_MODELS} can be open
                  together.
                </span>
              ) : (
                chosen.length === MAX_OPEN_MODELS && (
                  <span role="status" className="font-medium text-accent-900">
                    That is the most that can be open together.
                  </span>
                )
              )}
              <div className="ml-auto flex gap-2">
                <Popover
                  opened={isSaving}
                  onChange={setIsSaving}
                  position="top-end"
                  width={340}
                  radius="lg"
                  trapFocus
                >
                  <Popover.Target>
                    <Button
                      variant="default"
                      disabled={chosen.length === 0}
                      onClick={() => setIsSaving(!isSaving)}
                    >
                      Save as list
                    </Button>
                  </Popover.Target>
                  <Popover.Dropdown>
                    <SaveListForm models={chosen} onSaved={() => setIsSaving(false)} />
                  </Popover.Dropdown>
                </Popover>
                {modelIds.length > 0 && (
                  <Button
                    variant="default"
                    disabled={chosen.length === 0}
                    title="Closes the models that are open now"
                    onClick={() => open(true)}
                  >
                    Open only these
                  </Button>
                )}
                <Button disabled={chosen.length === 0 || isOverfull} onClick={() => open(false)}>
                  {chosen.length > 1 ? `Open ${chosen.length} models` : 'Open'}
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </SimpleDialog>
  )
}

export default ModelPicker
