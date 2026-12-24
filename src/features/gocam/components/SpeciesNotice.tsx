import type React from 'react'
import { useLoadedModels } from '../hooks/useLoadedModels'
import { useGetSpeciesNamesQuery } from '../slices/speciesApiSlice'

/** Says when the open models are not all of one species. */
const SpeciesNotice: React.FC = () => {
  const { models } = useLoadedModels()
  const { data: names = {} } = useGetSpeciesNamesQuery()
  const speciesIds = [...new Set(models.flatMap(model => model.speciesIds))]
  if (speciesIds.length < 2) return null
  return (
    <p
      role="status"
      className="mx-3 mb-3 rounded-lg bg-accent-100 px-3 py-2 text-xs leading-relaxed"
    >
      These models are of {speciesIds.length} species:{' '}
      {speciesIds.map(id => names[id] ?? id).join(', ')}. Units of different species never join.
    </p>
  )
}

export default SpeciesNotice
