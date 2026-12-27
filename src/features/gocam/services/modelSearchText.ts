import { parseModelIds } from './addressParams'

const MODEL_ID = /^gomodel:[0-9a-f]{16}$/i
const REFERENCE = /^(?:(PMID|DOI|GO_REF)\s*:\s*(\S+)|(\d{5,9}))$/i

/** The model IDs in a text that has nothing else. */
export const readModelIds = (text: string): string[] => {
  const ids = parseModelIds(text)
  return ids.every(id => MODEL_ID.test(id)) ? ids : []
}

/** The reference in a text, as Noctua has it. A number alone is from PubMed. */
export const readReference = (text: string): string | null => {
  const match = REFERENCE.exec(text.trim())
  return match && `${match[1]?.toUpperCase() ?? 'PMID'}:${match[2] ?? match[3]}`
}
