import type { PayloadAction } from '@reduxjs/toolkit'
import { createSlice } from '@reduxjs/toolkit'
import type { ColorBy } from '../graph/camCanvas'

export type SidePanelTab = 'details' | 'checks'

interface ViewState {
  /** Boxes, by a unit in them, or an arrow. */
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
    setSelection: (state, action: PayloadAction<string[]>) => {
      state.selectedUids = action.payload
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

export const { setSelection, setColorBy, toggleHighlightedModel, setSharedOnly, setTab } =
  viewSlice.actions
export const {
  selectSelectedUids,
  selectColorBy,
  selectHighlightedModelId,
  selectSharedOnly,
  selectTab,
} = viewSlice.selectors
