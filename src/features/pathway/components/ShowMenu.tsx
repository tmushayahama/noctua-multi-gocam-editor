import type React from 'react'
import { Button, Popover, Switch } from '@mantine/core'
import { IoChevronDown } from 'react-icons/io5'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import {
  selectSharedOnly,
  selectShowsChemicalLinks,
  selectShowsNearMisses,
  setSharedOnly,
  setShowsChemicalLinks,
  setShowsNearMisses,
} from '../slices/viewSlice'

/** What is drawn besides the boxes and their relations, and what is left out. */
const ShowMenu: React.FC = () => {
  const dispatch = useAppDispatch()
  const sharedOnly = useAppSelector(selectSharedOnly)
  const showsChemicalLinks = useAppSelector(selectShowsChemicalLinks)
  const showsNearMisses = useAppSelector(selectShowsNearMisses)

  return (
    <Popover position="bottom-start">
      <Popover.Target>
        <Button size="xs" variant="default" rightSection={<IoChevronDown />}>
          Show
        </Button>
      </Popover.Target>
      <Popover.Dropdown>
        <div className="flex w-64 flex-col gap-3">
          <Switch
            size="xs"
            label="Shared only"
            description="Leaves out everything that is in one model"
            checked={sharedOnly}
            onChange={event => dispatch(setSharedOnly(event.currentTarget.checked))}
          />
          <Switch
            size="xs"
            label="Chemical links"
            description="Made in one model and used in another, at the same location"
            checked={showsChemicalLinks}
            onChange={event => dispatch(setShowsChemicalLinks(event.currentTarget.checked))}
          />
          <Switch
            size="xs"
            label="Near-misses"
            description="Boxes with the same enabler and function that the join options keep apart"
            checked={showsNearMisses}
            onChange={event => dispatch(setShowsNearMisses(event.currentTarget.checked))}
          />
        </div>
      </Popover.Dropdown>
    </Popover>
  )
}

export default ShowMenu
