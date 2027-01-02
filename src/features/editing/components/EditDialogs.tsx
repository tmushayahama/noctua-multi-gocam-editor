import type React from 'react'
import { useState } from 'react'
import { useAppSelector } from '@/app/hooks'
import type { GraphModel } from '@/features/gocam/models/cam'
import { getCopyDifference, getCopyName } from '@/features/gocam/services/copies'
import type { JoinedGraph } from '@/features/gocam/services/joinServices'
import { findArrow, findBoxes } from '@/features/gocam/services/joinServices'
import { getTermLabel } from '@/features/gocam/services/unitFields'
import { getDeleteOperations, getRemoveRelationOperations } from '../services/operations'
import { selectEditDialog } from '../slices/editSlice'
import ChangeTermDialog from './ChangeTermDialog'
import DeleteDialog from './DeleteDialog'
import RelationDialog from './RelationDialog'
import UnitDialog from './UnitDialog'

interface EditDialogsProps {
  graph: JoinedGraph
  models: GraphModel[]
}

/** The dialog that is open, if any. */
const EditDialogs: React.FC<EditDialogsProps> = ({ graph, models }) => {
  const dialog = useAppSelector(selectEditDialog)
  // Another key starts a form again, with what is in the model now.
  const [version, setVersion] = useState(0)
  const restart = () => setVersion(current => current + 1)
  if (!dialog) return null

  if (dialog.kind === 'addUnit') {
    return <UnitDialog type={dialog.type} activity={null} models={models} />
  }
  if (dialog.kind === 'changeTerm') {
    const activities = models
      .flatMap(model => model.activities)
      .filter(({ uid }) => dialog.uids.includes(uid))
    return <ChangeTermDialog activities={activities} models={models} />
  }
  if (dialog.kind === 'addRelation') {
    const { sourceUids, targetUids } = dialog
    const hasBoth = ({ activities }: GraphModel) =>
      activities.some(
        ({ uid: source }) =>
          sourceUids.includes(source) &&
          activities.some(({ uid }) => uid !== source && targetUids.includes(uid))
      )
    const fitting = models.filter(hasBoth)
    // One of its ends was deleted, or its model closed.
    if (fitting.length === 0) return null
    return (
      <RelationDialog
        models={fitting}
        sourceUids={sourceUids}
        targetUids={targetUids}
        edge={null}
      />
    )
  }

  const model = models.find(({ id }) => id === dialog.modelId)
  if (!model) return null
  const connections = model.activities.flatMap(activity => activity.connections)

  if (dialog.kind === 'editUnit' || dialog.kind === 'deleteUnit') {
    const activity = model.activities.find(({ uid }) => uid === dialog.uid)
    // Not there any more while a deletion is finishing.
    if (!activity) return null
    if (dialog.kind === 'editUnit') {
      return (
        <UnitDialog
          key={version}
          type={activity.type}
          activity={activity}
          models={models}
          onRestart={restart}
        />
      )
    }
    const { uid, enabledBy, rootNode } = activity
    const units = findBoxes(graph, [uid]).flatMap(box => box.activities)
    const others = units.filter(other => other.uid !== uid)
    const copyName = getCopyName(units, uid)
    const difference = getCopyDifference(units, uid)
    const count = connections.filter(
      ({ sourceId, targetId }) => sourceId === uid || targetId === uid
    ).length
    return (
      <DeleteDialog
        title={enabledBy ? 'Delete unit' : 'Delete molecule'}
        model={model}
        operations={getDeleteOperations(activity, model)}
        remainingUids={others.map(({ uid }) => uid)}
      >
        <p>
          Delete <b>{getTermLabel(enabledBy ?? rootNode)}</b>
          {enabledBy && ` (${getTermLabel(rootNode)})`} from this model?
        </p>
        {copyName && (
          <p>
            This model has it more than once. Only <b>{copyName}</b> will be deleted
            {difference && ` (${difference})`}.
          </p>
        )}
        {count > 0 && (
          <p>{count === 1 ? '1 relation' : `${count} relations`} will be deleted with it.</p>
        )}
      </DeleteDialog>
    )
  }

  const edge = connections.find(({ uid }) => uid === dialog.uid)
  if (!edge) return null
  const ends = [edge.sourceId, edge.targetId]
  if (dialog.kind === 'editRelation') {
    return (
      <RelationDialog
        key={version}
        models={[model]}
        sourceUids={[ends[0]]}
        targetUids={[ends[1]]}
        edge={edge}
        onRestart={restart}
      />
    )
  }
  const [source, target] = ends.map(end => {
    const { enabledBy, rootNode } = model.activities.find(({ uid }) => uid === end)!
    return getTermLabel(enabledBy ?? rootNode)
  })
  return (
    <DeleteDialog
      title="Delete relation"
      model={model}
      operations={getRemoveRelationOperations(edge)}
      remainingUids={
        findArrow(graph, [edge.uid])?.edges.flatMap(({ uid }) => (uid === edge.uid ? [] : uid)) ??
        []
      }
    >
      Delete <b>{edge.label}</b> from <b>{source}</b> to <b>{target}</b> in this model?
    </DeleteDialog>
  )
}

export default EditDialogs
