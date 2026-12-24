import type React from 'react'
import { Button, Menu } from '@mantine/core'
import { useAppDispatch } from '@/app/hooks'
import { useAuth } from '@/features/auth/authProvider'
import { ActivityType } from '@/features/gocam/models/cam'
import type { JoinedActivity } from '@/features/gocam/services/joinServices'
import { getRelationOptions } from '../models/relationOptions'
import { openEditDialog } from '../slices/editSlice'

interface ModelActionsProps {
  modelId: string
  /** The model, and the copy if it has several, for a screen reader. */
  where: string
  uid: string
  item: 'Unit' | 'Relation'
}

/** "Edit" and "Delete" for a unit or relation in one of the models. */
export const ModelActions: React.FC<ModelActionsProps> = ({ modelId, where, uid, item }) => {
  const dispatch = useAppDispatch()
  const { isLoggedIn } = useAuth()
  if (!isLoggedIn) return null
  return (
    <div className="flex gap-1">
      {(['edit', 'delete'] as const).map(action => {
        const label = action === 'edit' ? 'Edit' : 'Delete'
        return (
          <Button
            key={action}
            size="compact-xs"
            variant="default"
            aria-label={`${label} in ${where}`}
            onClick={() => dispatch(openEditDialog({ kind: `${action}${item}`, modelId, uid }))}
          >
            {label}
          </Button>
        )
      })}
    </div>
  )
}

/** What can be done with the selected boxes. */
export const SelectionActions: React.FC<{ boxes: JoinedActivity[] }> = ({ boxes }) => {
  const dispatch = useAppDispatch()
  const { isLoggedIn } = useAuth()
  if (!isLoggedIn) return <p className="text-xs text-ink-soft">Log in to edit.</p>

  const units = boxes.filter(({ type }) => type === ActivityType.ACTIVITY)
  // A relation can also go from one copy to another in the same box.
  const [source, target = source] = boxes
  const isPair = boxes.length <= 2 && getRelationOptions(source.type, target.type).length > 0
  const hasCommonModel =
    isPair &&
    source.activities.some(({ modelId, uid }) =>
      target.activities.some(other => other.modelId === modelId && other.uid !== uid)
    )
  const getUids = (box: JoinedActivity) => box.activities.map(({ uid }) => uid)

  return (
    <div className="flex flex-wrap gap-2">
      {units.length > 0 && (
        <Button
          size="compact-xs"
          variant="default"
          onClick={() =>
            dispatch(openEditDialog({ kind: 'changeTerm', uids: units.flatMap(getUids) }))
          }
        >
          Change a term
        </Button>
      )}
      {hasCommonModel && (
        <Button
          size="compact-xs"
          variant="default"
          onClick={() =>
            dispatch(
              openEditDialog({
                kind: 'addRelation',
                sourceUids: getUids(source),
                targetUids: getUids(target),
              })
            )
          }
        >
          {boxes.length === 1 ? 'Add relation between copies' : 'Add relation'}
        </Button>
      )}
      {boxes.length === 2 && isPair && !hasCommonModel && (
        <p className="text-xs text-ink-soft">
          These boxes have no model in common. A relation can only join two units of the same model.
        </p>
      )}
    </div>
  )
}

/** The "Add" menu of the toolbar. */
export const AddMenu: React.FC<{ isDisabled: boolean }> = ({ isDisabled }) => {
  const dispatch = useAppDispatch()
  const { isLoggedIn } = useAuth()
  if (!isLoggedIn) return null
  const add = (type: ActivityType) => dispatch(openEditDialog({ kind: 'addUnit', type }))
  return (
    <Menu position="bottom-start">
      <Menu.Target>
        <Button size="xs" disabled={isDisabled}>
          Add
        </Button>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Item onClick={() => add(ActivityType.ACTIVITY)}>Unit</Menu.Item>
        <Menu.Item onClick={() => add(ActivityType.MOLECULE)}>Molecule</Menu.Item>
      </Menu.Dropdown>
    </Menu>
  )
}
