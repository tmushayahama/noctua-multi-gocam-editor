import type { PayloadAction } from '@reduxjs/toolkit'
import { createSlice } from '@reduxjs/toolkit'
import { modelApi } from './modelApiSlice'

/** The models that were changed in Noctua since this page read them. */
export const changesSlice = createSlice({
  name: 'changes',
  initialState: { changedModelIds: [] as string[] },
  reducers: {
    modelChanged: (state, { payload: modelId }: PayloadAction<string>) => {
      if (!state.changedModelIds.includes(modelId)) state.changedModelIds.push(modelId)
    },
  },
  extraReducers: builder => {
    // Also after a save, which gives back the whole model.
    builder.addMatcher(modelApi.endpoints.getModel.matchFulfilled, (state, { meta }) => {
      const modelId = meta.arg.originalArgs
      state.changedModelIds = state.changedModelIds.filter(id => id !== modelId)
    })
  },
  selectors: {
    selectChangedModelIds: state => state.changedModelIds,
  },
})

export const { modelChanged } = changesSlice.actions
export const { selectChangedModelIds } = changesSlice.selectors
