import type { PayloadAction } from '@reduxjs/toolkit'
import { createSlice } from '@reduxjs/toolkit'

export type PickerTab = 'search' | 'lists'

interface ModelDialogsState {
  /** The part of the popup to choose models that is shown, or null when it is closed. */
  pickerTab: PickerTab | null
  /** The model whose preview is shown in a popup of its own. */
  previewedModelId: string | null
}

const initialState: ModelDialogsState = { pickerTab: null, previewedModelId: null }

/** Which popup about models is open. */
export const modelDialogsSlice = createSlice({
  name: 'modelDialogs',
  initialState,
  reducers: {
    openPicker: (state, action: PayloadAction<PickerTab>) => {
      state.pickerTab = action.payload
    },
    closePicker: state => {
      state.pickerTab = null
    },
    previewModel: (state, action: PayloadAction<string | null>) => {
      state.previewedModelId = action.payload
    },
  },
  selectors: {
    selectPickerTab: state => state.pickerTab,
    selectPreviewedModelId: state => state.previewedModelId,
  },
})

export const { openPicker, closePicker, previewModel } = modelDialogsSlice.actions
export const { selectPickerTab, selectPreviewedModelId } = modelDialogsSlice.selectors
