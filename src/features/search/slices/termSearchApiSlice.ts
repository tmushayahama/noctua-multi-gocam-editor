import { ENVIRONMENT } from '@/@noctua.core/data/constants'
import apiService from '@/app/store/apiService'
import type { Term } from '@/features/gocam/models/cam'
import { loadJsonp } from '../services/jsonp'

export interface TermResult extends Term {
  /** Obsolete, or marked as not for annotation. */
  isDisabled: boolean
}

/** Which terms are searched. */
export interface TermScope {
  /** Terms below any of these. */
  rootTypeIds?: string[]
  /** But not below any of these. */
  excludedRootTypeIds?: string[]
  /** Only obsolete terms. These are below nothing. */
  isObsolete?: boolean
  /** For genes, as thousands of species have one of the same name. */
  putsModelOrganismsFirst?: boolean
}

interface TermSearchArg extends TermScope {
  text: string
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

/** The last word is still being typed, so it also finds longer words, after the word itself. */
const toQuery = (text: string) => {
  if (/^\w+$/.test(text)) return `(${text}^10 OR ${text}*)`
  return /^[\w ]+$/.test(text) ? `${text}*` : escape(text)
}

/** The codes at the end of the names of their genes. */
const MODEL_ORGANISMS = 'Hsap Mmus Rnor Drer Dmel Cele Scer Spom Atha'

const termSearchApi = apiService.injectEndpoints({
  endpoints: builder => ({
    searchTerms: builder.query<TermResult[], TermSearchArg>({
      async queryFn({
        text,
        rootTypeIds = [],
        excludedRootTypeIds = [],
        isObsolete,
        putsModelOrganismsFirst,
      }) {
        const params = new URLSearchParams({
          q: toQuery(text),
          defType: 'edismax',
          wt: 'json',
          rows: '50',
          fl: 'annotation_class,annotation_class_label,is_obsolete,isa_closure,subset',
        })
        const filters = [
          'document_category:"ontology_class"',
          isObsolete
            ? 'is_obsolete:true'
            : rootTypeIds.map(id => `isa_closure:"${id}"`).join(' OR '),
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
        if (putsModelOrganismsFirst) {
          const codes = MODEL_ORGANISMS.split(' ').join(' OR ')
          params.append('bq', `annotation_class_label_searchable:(${codes})^20`)
        }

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
