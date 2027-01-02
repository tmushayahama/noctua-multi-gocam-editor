import { afterEach, describe, expect, it, vi } from 'vitest'
import { store } from '@/app/store/store'
import { modelsChanged, selectChangedModelIds } from '@/features/gocam/slices/changesSlice'
import { modelApi } from '@/features/gocam/slices/modelApiSlice'

const MODEL_ID = 'gomodel:1'

/** Read the model, with something that happens before Noctua answers. */
const read = async (meanwhile = () => {}) => {
  const request = Promise.withResolvers<void>()
  const answer = Promise.withResolvers<Response>()
  vi.stubGlobal('fetch', () => {
    request.resolve()
    return answer.promise
  })
  const reading = store.dispatch(
    modelApi.endpoints.getModel.initiate(MODEL_ID, { forceRefetch: true, subscribe: false })
  )
  await request.promise
  meanwhile()
  answer.resolve(Response.json({ 'message-type': 'success', data: { id: MODEL_ID } }))
  await reading
  return selectChangedModelIds(store.getState())
}

describe('models that changed in Noctua', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('are up to date after they are read again', async () => {
    store.dispatch(modelsChanged([MODEL_ID]))
    expect(selectChangedModelIds(store.getState())).toEqual([MODEL_ID])
    expect(await read()).toEqual([])
  })

  it('are not when they change while they are read', async () => {
    expect(await read(() => store.dispatch(modelsChanged([MODEL_ID])))).toEqual([MODEL_ID])
    expect(await read()).toEqual([])
  })
})
