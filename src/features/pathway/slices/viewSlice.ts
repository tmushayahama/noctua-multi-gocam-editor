import type { PayloadAction } from '@reduxjs/toolkit'
import { createSlice } from '@reduxjs/toolkit'
import type { JoinExceptions } from '@/features/gocam/models/joinOptions'
import type { Direction } from '@/features/gocam/services/traceServices'
import type { ColorBy } from '../graph/camCanvas'

export type SidePanelTab = 'details' | 'checks'

interface ViewState {
  /** Boxes, by a unit in them, or an arrow, chemical link or protein link. */
  selectedUids: string[]
  /** What is followed from the selected box, or the way between two. The rest is faded. */
  trace: Direction | 'path' | null
  colorBy: ColorBy
  highlightedModelId: string | null
  sharedOnly: boolean
  /** Leaves out what is neither shared or linked, nor next to something that is. */
  hidesUnlinkedUnits: boolean
  showsChemicalLinks: boolean
  showsProteinLinks: boolean
  showsNearMisses: boolean
  /** In plain boxes, every term of a unit. */
  showsTerms: boolean
  exceptions: JoinExceptions
  /** Hidden by the curator, one by one. */
  hiddenModelIds: string[]
  /** Leaves out models without a shared box or a link. */
  hidesUnlinked: boolean
  tab: SidePanelTab
}

const initialState: ViewState = {
  selectedUids: [],
  trace: null,
  colorBy: 'default',
  highlightedModelId: null,
  sharedOnly: false,
  hidesUnlinkedUnits: false,
  showsChemicalLinks: true,
  showsProteinLinks: true,
  showsNearMisses: true,
  showsTerms: false,
  exceptions: { joined: [], split: [] },
  hiddenModelIds: [],
  hidesUnlinked: false,
  tab: 'details',
}

/** How the graph is looked at. Unlike the join options, this is not part of a shared link. */
export const viewSlice = createSlice({
  name: 'view',
  initialState,
  reducers: {
    setSelection: (state, action: PayloadAction<string[]>) => {
      state.selectedUids = action.payload
      if (action.payload.length === 0) state.trace = null
    },
    setTrace: (state, action: PayloadAction<ViewState['trace']>) => {
      state.trace = action.payload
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
    setHidesUnlinkedUnits: (state, action: PayloadAction<boolean>) => {
      state.hidesUnlinkedUnits = action.payload
    },
    setShowsChemicalLinks: (state, action: PayloadAction<boolean>) => {
      state.showsChemicalLinks = action.payload
    },
    setShowsProteinLinks: (state, action: PayloadAction<boolean>) => {
      state.showsProteinLinks = action.payload
    },
    setShowsNearMisses: (state, action: PayloadAction<boolean>) => {
      state.showsNearMisses = action.payload
    },
    setShowsTerms: (state, action: PayloadAction<boolean>) => {
      state.showsTerms = action.payload
    },
    /** Draw these units as one box. */
    treatAsSame: (state, action: PayloadAction<string[]>) => {
      state.exceptions.joined.push(action.payload)
    },
    /** Draw the units of a box apart, by model, or as they were before they were joined by hand. */
    splitBox: (state, action: PayloadAction<string[]>) => {
      const { joined, split } = state.exceptions
      const kept = joined.filter(uids => !uids.some(uid => action.payload.includes(uid)))
      if (kept.length < joined.length) state.exceptions.joined = kept
      else split.push(...action.payload)
    },
    clearExceptions: state => {
      state.exceptions = initialState.exceptions
    },
    toggleHiddenModel: (state, action: PayloadAction<string>) => {
      const modelId = action.payload
      const isHidden = state.hiddenModelIds.includes(modelId)
      state.hiddenModelIds = isHidden
        ? state.hiddenModelIds.filter(id => id !== modelId)
        : [...state.hiddenModelIds, modelId]
      if (state.highlightedModelId === modelId) state.highlightedModelId = null
    },
    setHidesUnlinked: (state, action: PayloadAction<boolean>) => {
      state.hidesUnlinked = action.payload
    },
    /** Forget what was chosen for models that are not open any more. */
    keepModels: (state, { payload: openIds }: PayloadAction<string[]>) => {
      const kept = state.hiddenModelIds.filter(id => openIds.includes(id))
      // A new list with the same models would draw the graph again.
      if (kept.length < state.hiddenModelIds.length) state.hiddenModelIds = kept
      const { highlightedModelId } = state
      if (highlightedModelId && !openIds.includes(highlightedModelId))
        state.highlightedModelId = null
    },
    setTab: (state, action: PayloadAction<SidePanelTab>) => {
      state.tab = action.payload
    },
  },
  selectors: {
    selectSelectedUids: state => state.selectedUids,
    selectTrace: state => state.trace,
    selectColorBy: state => state.colorBy,
    selectHighlightedModelId: state => state.highlightedModelId,
    selectSharedOnly: state => state.sharedOnly,
    selectHidesUnlinkedUnits: state => state.hidesUnlinkedUnits,
    selectShowsChemicalLinks: state => state.showsChemicalLinks,
    selectShowsProteinLinks: state => state.showsProteinLinks,
    selectShowsNearMisses: state => state.showsNearMisses,
    selectShowsTerms: state => state.showsTerms,
    selectExceptions: state => state.exceptions,
    selectHiddenModelIds: state => state.hiddenModelIds,
    selectHidesUnlinked: state => state.hidesUnlinked,
    selectTab: state => state.tab,
  },
})

export const {
  setSelection,
  setTrace,
  setColorBy,
  toggleHighlightedModel,
  setSharedOnly,
  setHidesUnlinkedUnits,
  setShowsChemicalLinks,
  setShowsProteinLinks,
  setShowsNearMisses,
  setShowsTerms,
  treatAsSame,
  splitBox,
  clearExceptions,
  toggleHiddenModel,
  setHidesUnlinked,
  keepModels,
  setTab,
} = viewSlice.actions
export const {
  selectSelectedUids,
  selectTrace,
  selectColorBy,
  selectHighlightedModelId,
  selectSharedOnly,
  selectHidesUnlinkedUnits,
  selectShowsChemicalLinks,
  selectShowsProteinLinks,
  selectShowsNearMisses,
  selectShowsTerms,
  selectExceptions,
  selectHiddenModelIds,
  selectHidesUnlinked,
  selectTab,
} = viewSlice.selectors
