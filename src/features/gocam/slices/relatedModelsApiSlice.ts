import type { FetchBaseQueryError } from '@reduxjs/toolkit/query/react'
import { ENVIRONMENT } from '@/@noctua.core/data/constants'
import apiService from '@/app/store/apiService'
import type { Entity } from '../models/cam'

export interface RelatedModel {
  id: string
  title: string
  state: string
  /** The gene products it has in common with the open models. */
  geneProducts: string[]
}

interface SearchResponse {
  models?: { id: string; title: string; state: string }[]
}

/** Requests at a time, to go easy on Noctua. */
const WORKERS = 4

const relatedModelsApi = apiService.injectEndpoints({
  endpoints: builder => ({
    /** Models with any of these gene products, those with the most first. */
    findRelatedModels: builder.query<RelatedModel[], Entity[]>({
      async queryFn(geneProducts, _api, _extraOptions, baseQuery) {
        const found = new Map<string, RelatedModel>()
        const queue = [...geneProducts]
        let error: FetchBaseQueryError | undefined
        // Noctua finds models with all of the gene products it is given, so each is a request.
        const work = async () => {
          for (let gene = queue.shift(); gene && !error; gene = queue.shift()) {
            const result = await baseQuery({
              url: `${ENVIRONMENT.globalBaristaLocation}/search/models`,
              params: { gp: gene.id, limit: 100 },
            })
            error ??= result.error
            for (const { id, title, state } of (result.data as SearchResponse)?.models ?? []) {
              const model = found.get(id) ?? { id, title, state, geneProducts: [] }
              model.geneProducts.push(gene.label)
              found.set(id, model)
            }
          }
        }
        await Promise.all(Array.from({ length: WORKERS }, work))
        if (error) return { error }
        return {
          data: [...found.values()].sort((a, b) => b.geneProducts.length - a.geneProducts.length),
        }
      },
    }),
  }),
})

export const { useFindRelatedModelsQuery } = relatedModelsApi
