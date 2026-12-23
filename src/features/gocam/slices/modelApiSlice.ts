import type { SerializedError } from '@reduxjs/toolkit'
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query/react'
import { ENVIRONMENT } from '@/@noctua.core/data/constants'
import apiService from '@/app/store/apiService'
import type { GraphModel } from '../models/cam'
import type { MinervaModel } from '../services/graphServices'
import { transformGraphData } from '../services/graphServices'

const modelApi = apiService.injectEndpoints({
  endpoints: builder => ({
    /** One model, by `gomodel:` ID. Reading needs no login, so the token is not sent. */
    getModel: builder.query<GraphModel, string>({
      query: modelId => ({
        url: `${ENVIRONMENT.globalBaristaLocation}/api/${ENVIRONMENT.globalMinervaDefinitionName}/m3Batch`,
        params: {
          intention: 'query',
          requests: JSON.stringify([
            { entity: 'model', operation: 'get', arguments: { 'model-id': modelId } },
          ]),
        },
        // Barista and Minerva report errors with status 200.
        validateStatus: (response, body) => response.ok && body?.['message-type'] === 'success',
      }),
      transformResponse: (response: { data: MinervaModel }) => transformGraphData(response.data),
    }),
  }),
})

export const { useGetModelQuery } = modelApi

/** What is known about one model so far. */
export const selectModelResult = modelApi.endpoints.getModel.select

/** Why a model could not be opened, for the curator. */
export const getModelErrorMessage = (error: FetchBaseQueryError | SerializedError): string => {
  if (!('status' in error)) return `Noctua returned an error: ${error.message}`
  if (error.status === 'FETCH_ERROR') return "Couldn't reach Noctua."
  if (error.status === 'PARSING_ERROR') {
    return `Noctua returned an error: HTTP ${error.originalStatus}`
  }
  const message = (error.data as { message?: string } | null)?.message ?? `HTTP ${error.status}`
  return message.includes('UnknownIdentifierException')
    ? 'There is no model with this ID.'
    : `Noctua returned an error: ${message}`
}
