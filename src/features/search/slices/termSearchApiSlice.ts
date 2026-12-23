import { ENVIRONMENT } from '@/@noctua.core/data/constants'
import apiService from '@/app/store/apiService'
import type { Term } from '@/features/gocam/models/cam'
import { loadJsonp } from '../services/jsonp'

export interface TermResult extends Term {
  /** Obsolete, or marked as not for annotation. */
  isDisabled: boolean
}

interface TermSearchArg {
  text: string
  /** Terms below any of these. */
  rootTypeIds: string[]
  /** But not below any of these. */
  excludedRootTypeIds?: string[]
}

interface GolrResponse {
  response: {
    docs: {
      annotation_class: string
      annotation_class_label: string
      is_obsolete?: boolean
      isa_closure?: string[]
      subset?: string[]
    }[]
  }
}

const escape = (text: string) => text.replace(/([!*+\-<>=()[\]{}^~?:\\/"|&])/g, '\\$1')

/** The last word is still being typed, so it also finds longer words. */
const toQuery = (text: string) => (/^[\w ]+$/.test(text) ? `${text}*` : escape(text))

const termSearchApi = apiService.injectEndpoints({
  endpoints: builder => ({
    searchTerms: builder.query<TermResult[], TermSearchArg>({
      async queryFn({ text, rootTypeIds, excludedRootTypeIds = [] }) {
        const params = new URLSearchParams({
          q: toQuery(text),
          defType: 'edismax',
          wt: 'json',
          rows: '50',
          fl: 'annotation_class,annotation_class_label,is_obsolete,isa_closure,subset',
        })
        const filters = [
          'document_category:"ontology_class"',
          rootTypeIds.map(id => `isa_closure:"${id}"`).join(' OR '),
          ...excludedRootTypeIds.map(id => `-isa_closure:"${id}"`),
        ]
        for (const filter of filters) params.append('fq', filter)
        // The weights of the Visual Pathway Editor.
        const fields = [
          'annotation_class^3',
          'annotation_class_label_searchable^5.5',
          'description_searchable^1',
          'comment_searchable^0.5',
          'synonym_searchable^1',
          'alternate_id^1',
        ]
        for (const field of fields) params.append('qf', field)

        try {
          const { response } = await loadJsonp<GolrResponse>(
            `${ENVIRONMENT.globalGolrNeoServer}select?${params}`
          )
          return {
            data: response.docs.map(doc => ({
              id: doc.annotation_class,
              label: doc.annotation_class_label,
              rootTypes: doc.isa_closure ?? [],
              isDisabled:
                doc.is_obsolete === true ||
                doc.subset?.includes('gocheck_do_not_annotate') === true,
            })),
          }
        } catch (error) {
          return { error: { status: 'CUSTOM_ERROR', error: String(error) } }
        }
      },
    }),
  }),
})

export const { useSearchTermsQuery } = termSearchApi
