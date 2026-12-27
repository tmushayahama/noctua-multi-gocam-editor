import { ENVIRONMENT } from '@/@noctua.core/data/constants'
import type { ListedModel } from '../models/savedList'

/** Models as a table (TSV), with where to open each. */
export const getListFile = (models: ListedModel[]) =>
  [
    ['Model ID', 'Title', 'State', 'Address'],
    ...models.map(({ id, title, state }) => [
      id,
      title,
      state,
      `${ENVIRONMENT.workbenchUrl}noctua-visual-pathway-editor?model_id=${id}`,
    ]),
  ]
    .map(cells => cells.map(cell => cell.replace(/\s+/g, ' ')).join('\t') + '\n')
    .join('')

/** The model IDs anywhere in a text, each once. Without `gomodel:` only the usual 16 characters count. */
export const findModelIds = (text: string) => [
  ...new Set(
    text.match(/gomodel:[\w-]+/g) ??
      (text.match(/\b[0-9a-f]{16}\b/g) ?? []).map(id => `gomodel:${id}`)
  ),
]

/** A name for a file, from that of a list. */
export const getFileName = (name: string) =>
  `${name.trim().replace(/[^\p{L}\p{N}]+/gu, '-') || 'models'}.tsv`
