import type { Middleware } from '@reduxjs/toolkit'
import { combineSlices, configureStore } from '@reduxjs/toolkit'
import { setupListeners } from '@reduxjs/toolkit/query'
import apiService from './apiService'
import { toastSlice } from '@/@noctua.core/components/toast/toastSlice'
import { authSlice } from '@/features/auth/slices/authSlice'
import { viewSlice } from '@/features/pathway/slices/viewSlice'

const rootReducer = combineSlices({
  auth: authSlice.reducer,
  toast: toastSlice.reducer,
  view: viewSlice.reducer,
  [apiService.reducerPath]: apiService.reducer,
})

const middlewares: Middleware[] = [apiService.middleware]

export type RootState = ReturnType<typeof rootReducer>

export const makeStore = (preloadedState?: Partial<RootState>) => {
  const store = configureStore({
    reducer: rootReducer,
    middleware: getDefaultMiddleware => getDefaultMiddleware().concat(middlewares),
    preloadedState,
  })
  setupListeners(store.dispatch)
  return store
}

export const store = makeStore()

export type AppStore = typeof store
export type AppDispatch = AppStore['dispatch']
