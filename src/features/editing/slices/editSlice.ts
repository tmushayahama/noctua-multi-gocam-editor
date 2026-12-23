import type { PayloadAction } from '@reduxjs/toolkit'
import { createSlice } from '@reduxjs/toolkit'
import type { ActivityType } from '@/features/gocam/models/cam'

/** What the curator is editing. Units and relations are named by the uid they have in their model. */
export type EditDialog =
  | { kind: 'addUnit'; type: ActivityType }
  | { kind: 'editUnit' | 'deleteUnit'; modelId: string; uid: string }
  /** From the first box to the second, each by the units in it. */
  | { kind: 'addRelation'; sourceUids: string[]; targetUids: string[] }
  | { kind: 'editRelation' | 'deleteRelation'; modelId: string; uid: string }
  | { kind: 'changeTerm'; uids: string[] }

export const editSlice = createSlice({
  name: 'edit',
  initialState: { dialog: null as EditDialog | null },
  reducers: {
    openEditDialog: (state, action: PayloadAction<EditDialog>) => {
      state.dialog = action.payload
    },
    closeEditDialog: state => {
      state.dialog = null
    },
  },
  selectors: {
    selectEditDialog: state => state.dialog,
  },
})

export const { openEditDialog, closeEditDialog } = editSlice.actions
export const { selectEditDialog } = editSlice.selectors
