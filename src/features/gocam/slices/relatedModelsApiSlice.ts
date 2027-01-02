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

interface RelatedModels {
  models: RelatedModel[]
  /** The gene products that Noctua gave no answer for. */
  failedCount: number
  /** Some are in more models than Noctua was asked for. */
  isCutOff: boolean
}

interface SearchResponse {
  models?: { id: string; title: string; state: string }[]
}

/** Requests at a time, to go easy on Noctua. */
const WORKERS = 4
/** Models for each gene product. */
const LIMIT = 100

const relatedModelsApi = apiService.injectEndpoints({
  endpoints: builder => ({
    /** Models with any of these gene products, those with the most first. */
    findRelatedModels: builder.query<RelatedModels, Entity[]>({
      async queryFn(geneProducts, _api, _extraOptions, baseQuery) {
        const found = new Map<string, RelatedModel>()
        const queue = [...geneProducts]
        const errors: FetchBaseQueryError[] = []
        let isCutOff = false
        // Noctua finds models with all of the gene products it is given, so each is a request.
        const work = async () => {
          for (let gene = queue.shift(); gene; gene = queue.shift()) {
            const result = await baseQuery({
              url: `${ENVIRONMENT.globalBaristaLocation}/search/models`,
              params: { gp: gene.id, limit: LIMIT },
            })
            if (result.error) errors.push(result.error)
            const models = (result.data as SearchResponse | undefined)?.models ?? []
            if (models.length >= LIMIT) isCutOff = true
            for (const { id, title, state } of models) {
              const model = found.get(id) ?? { id, title, state, geneProducts: [] }
              model.geneProducts.push(gene.label)
              found.set(id, model)
            }
          }
        }
        await Promise.all(Array.from({ length: WORKERS }, work))
        if (errors.length > 0 && errors.length === geneProducts.length) return { error: errors[0] }
        const models = [...found.values()].sort(
          (a, b) => b.geneProducts.length - a.geneProducts.length
        )
        return { data: { models, failedCount: errors.length, isCutOff } }
      },
    }),
  }),
})

export const { useFindRelatedModelsQuery } = relatedModelsApi
