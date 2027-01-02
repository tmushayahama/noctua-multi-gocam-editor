import type { PayloadAction } from '@reduxjs/toolkit'
import { createSlice } from '@reduxjs/toolkit'
import { modelApi } from './modelApiSlice'

interface ChangesState {
  changedModelIds: string[]
  /** Those changed after they were last asked for, so the answer may not have the change yet. */
  changedSinceRequestIds: string[]
}

const without = (ids: string[], removed: string) => ids.filter(id => id !== removed)

/** The models that may have changed in Noctua since this page read them. */
export const changesSlice = createSlice({
  name: 'changes',
  initialState: { changedModelIds: [], changedSinceRequestIds: [] } as ChangesState,
  reducers: {
    modelsChanged: (state, { payload: modelIds }: PayloadAction<string[]>) => {
      state.changedModelIds = [...new Set([...state.changedModelIds, ...modelIds])]
      state.changedSinceRequestIds = [...new Set([...state.changedSinceRequestIds, ...modelIds])]
    },
    modelRequested: (state, { payload: modelId }: PayloadAction<string>) => {
      state.changedSinceRequestIds = without(state.changedSinceRequestIds, modelId)
    },
  },
  extraReducers: builder => {
    builder.addMatcher(modelApi.endpoints.getModel.matchPending, (state, { meta }) => {
      state.changedSinceRequestIds = without(state.changedSinceRequestIds, meta.arg.originalArgs)
    })
    // Also after a save, which gives back the whole model.
    builder.addMatcher(modelApi.endpoints.getModel.matchFulfilled, (state, { meta }) => {
      const modelId = meta.arg.originalArgs
      if (state.changedSinceRequestIds.includes(modelId)) return
      state.changedModelIds = without(state.changedModelIds, modelId)
    })
  },
  selectors: {
    selectChangedModelIds: state => state.changedModelIds,
    selectChangedSinceRequestIds: state => state.changedSinceRequestIds,
  },
})

export const { modelsChanged, modelRequested } = changesSlice.actions
export const { selectChangedModelIds, selectChangedSinceRequestIds } = changesSlice.selectors
