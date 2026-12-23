import type { PayloadAction } from '@reduxjs/toolkit'
import { createSlice } from '@reduxjs/toolkit'
import type { ColorBy, SelectMode } from '../graph/camCanvas'

export type SidePanelTab = 'details' | 'checks'

interface ViewState {
  selectedUids: string[]
  colorBy: ColorBy
  highlightedModelId: string | null
  sharedOnly: boolean
  tab: SidePanelTab
}

const initialState: ViewState = {
  selectedUids: [],
  colorBy: 'default',
  highlightedModelId: null,
  sharedOnly: false,
  tab: 'details',
}

/** How the graph is looked at. Unlike the join options, this is not part of a shared link. */
export const viewSlice = createSlice({
  name: 'view',
  initialState,
  reducers: {
    selectBoxes: (state, action: PayloadAction<{ uids: string[]; mode?: SelectMode }>) => {
      const { uids, mode = 'replace' } = action.payload
      if (mode === 'replace') {
        state.selectedUids = uids
      } else if (mode === 'add') {
        state.selectedUids = [...new Set([...state.selectedUids, ...uids])]
      } else {
        const kept = state.selectedUids.filter(uid => !uids.includes(uid))
        const added = uids.filter(uid => !state.selectedUids.includes(uid))
        state.selectedUids = [...kept, ...added]
      }
    },
    setColorBy: (state, action: PayloadAction<ColorBy>) => {
      state.colorBy = action.payload
    },
    toggleHighlightedModel: (state, action: PayloadAction<string>) => {
      state.highlightedModelId = state.highlightedModelId === action.payload ? null : action.payload
    },
    setSharedOnly: (state, action: PayloadAction<boolean>) => {
      state.sharedOnly = action.payload
    },
    setTab: (state, action: PayloadAction<SidePanelTab>) => {
      state.tab = action.payload
    },
  },
  selectors: {
    selectSelectedUids: state => state.selectedUids,
    selectColorBy: state => state.colorBy,
    selectHighlightedModelId: state => state.highlightedModelId,
    selectSharedOnly: state => state.sharedOnly,
    selectTab: state => state.tab,
  },
})

export const { selectBoxes, setColorBy, toggleHighlightedModel, setSharedOnly, setTab } =
  viewSlice.actions
export const {
  selectSelectedUids,
  selectColorBy,
  selectHighlightedModelId,
  selectSharedOnly,
  selectTab,
} = viewSlice.selectors
