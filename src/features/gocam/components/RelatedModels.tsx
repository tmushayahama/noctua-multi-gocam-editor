import type React from 'react'
import { useState } from 'react'
import { Button } from '@mantine/core'
import SimpleDialog from '@/@noctua.core/components/dialog/SimpleDialog'
import { useLoadedModels } from '../hooks/useLoadedModels'
import { useOpenModels } from '../hooks/useOpenModels'
import type { Entity, GraphModel } from '../models/cam'
import { RootTypes } from '../models/cam'
import { getUnitFields } from '../services/unitFields'
import { useFindRelatedModelsQuery } from '../slices/relatedModelsApiSlice'

const MAX_GENE_PRODUCTS = 20

/** The gene products of these models, those in the most models first. */
const getGeneProducts = (models: GraphModel[]): Entity[] => {
  const counts = new Map<string, { gene: Entity; modelIds: Set<string> }>()
  for (const activity of models.flatMap(model => model.activities)) {
    const { enabler, components } = getUnitFields(activity)
    for (const { node } of [...enabler, ...components]) {
      if (!node.rootTypes.includes(RootTypes.MOLECULAR_ENTITY)) continue
      const { id, label } = node
      const count = counts.get(id) ?? { gene: { id, label }, modelIds: new Set() }
      count.modelIds.add(activity.modelId)
      counts.set(id, count)
    }
  }
  return [...counts.values()]
    .sort((a, b) => b.modelIds.size - a.modelIds.size)
    .map(({ gene }) => gene)
}

const RelatedModelList: React.FC = () => {
  const { modelIds, addModels } = useOpenModels()
  const { models } = useLoadedModels()
  // Opening one of the results doesn't start a new search.
  const [geneProducts] = useState(() => getGeneProducts(models))
  const { data, isFetching, isError } = useFindRelatedModelsQuery(
    geneProducts.slice(0, MAX_GENE_PRODUCTS)
  )
  const related = (data?.models ?? []).filter(
    ({ id, state }) => !modelIds.includes(id) && state !== 'delete'
  )

  if (isFetching) return <p>Searching...</p>
  if (isError) return <p className="text-red-700">Couldn&apos;t search Noctua.</p>
  return (
    <>
      {geneProducts.length > MAX_GENE_PRODUCTS && (
        <p className="mb-2 text-xs text-ink-soft">
          Searched for the {MAX_GENE_PRODUCTS} gene products that the most open models have.
        </p>
      )}
      {data && (data.isCutOff || data.failedCount > 0) && (
        <p className="mb-2 rounded-lg bg-accent-100 px-3 py-2 text-xs">
          {data.isCutOff
            ? 'Some gene products are in too many models to list all of them.'
            : "Noctua didn't answer for some gene products, so models may be missing."}
        </p>
      )}
      {related.length === 0 ? (
        <p>No related models found.</p>
      ) : (
        <ul>
          {related.map(({ id, title, state, geneProducts }) => (
            <li key={id} className="flex items-start gap-3 border-b border-line py-2">
              <div className="min-w-0 flex-1 break-words">
                {title || id} <span className="text-xs text-ink-soft">{state}</span>
                <div className="text-xs text-ink-soft">Also has {geneProducts.join(', ')}</div>
              </div>
              <Button size="compact-xs" variant="default" onClick={() => addModels([id])}>
                Open
              </Button>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

/** Finds other models with the same gene products as the open ones. */
const RelatedModels: React.FC = () => {
  const { models, isLoading } = useLoadedModels()
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <Button
        size="xs"
        variant="default"
        fullWidth
        disabled={models.length === 0 || isLoading}
        onClick={() => setIsOpen(true)}
      >
        Find related models
      </Button>
      <SimpleDialog
        open={isOpen}
        onClose={() => setIsOpen(false)}
        title="Related models"
        size="sm"
        tall
      >
        <div className="p-4 text-sm">
          <RelatedModelList />
        </div>
      </SimpleDialog>
    </>
  )
}

export default RelatedModels
