import type { FetchBaseQueryError } from '@reduxjs/toolkit/query/react'
import type { RootState } from '@/app/store/store'
import apiService from '@/app/store/apiService'
import { ENVIRONMENT } from '@/@noctua.core/data/constants'
import type { GraphModel } from '@/features/gocam/models/cam'
import type { MinervaModel } from '@/features/gocam/services/graphServices'
import { transformGraphData } from '@/features/gocam/services/graphServices'
import { createPacketId } from '@/features/gocam/services/noctuaSocket'
import {
  modelRequested,
  modelsChanged,
  selectChangedSinceRequestIds,
} from '@/features/gocam/slices/changesSlice'
import { modelApi } from '@/features/gocam/slices/modelApiSlice'
import type { Operation } from '../services/operations'

interface SaveModelArg {
  modelId: string
  operations: Operation[]
}

export type SaveError = FetchBaseQueryError & {
  /** Part of the change may still be in Noctua's memory, because undoing it failed too. */
  isUndoFailed?: boolean
}

/** Barista turned the request down, e.g. because the login has expired. Nothing was changed. */
const isRefusedByBarista = ({ data }: FetchBaseQueryError) =>
  // Minerva spells it `message-type`.
  (data as { message_type?: string } | undefined)?.message_type === 'error'

const saveApi = apiService.injectEndpoints({
  endpoints: builder => ({
    /** Change one model. It is saved completely or, when anything fails, not at all. */
    saveModel: builder.mutation<GraphModel, SaveModelArg>({
      async queryFn({ modelId, operations }, { dispatch, getState }, _extraOptions, baseQuery) {
        const { baristaToken, user } = (getState() as RootState).auth
        const request = async (requests: Operation[]) => {
          const body = new URLSearchParams({
            token: baristaToken ?? '',
            intention: 'action',
            'packet-id': createPacketId(),
            requests: JSON.stringify(requests),
          })
          if (user?.group) body.set('provided-by', user.group.id)
          dispatch(modelRequested(modelId))
          const { data, error } = await baseQuery({
            url: `${ENVIRONMENT.globalBaristaLocation}/api/${ENVIRONMENT.globalMinervaDefinitionName}/m3BatchPrivileged`,
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
            body: body.toString(),
            // Barista and Minerva report errors with status 200.
            validateStatus: (response, result) =>
              response.ok && result?.['message-type'] === 'success',
          })
          if (error) return { error }
          const model = transformGraphData((data as { data: MinervaModel }).data)
          const isChanged = selectChangedSinceRequestIds(getState() as RootState).includes(modelId)
          dispatch(modelApi.util.upsertQueryData('getModel', modelId, model))
          // Someone else changed it during the save, which may not be in the answer.
          if (isChanged) dispatch(modelsChanged([modelId]))
          return { data: model }
        }
        const step = (operation: string): Operation => ({
          entity: 'model',
          operation,
          arguments: { 'model-id': modelId },
        })

        // `get` makes Minerva answer with the whole model instead of what changed.
        const result = await request([...operations, step('store'), step('get')])
        if (!result.error) return result
        if (isRefusedByBarista(result.error)) return { error: result.error }
        // Minerva keeps the steps before the one that failed, and the next save by anyone would
        // make them permanent.
        const undo = await request([step('reset')])
        if (undo.error) dispatch(modelsChanged([modelId]))
        return { error: { ...result.error, isUndoFailed: undo.error !== undefined } as SaveError }
      },
    }),
  }),
})

export const { useSaveModelMutation } = saveApi
