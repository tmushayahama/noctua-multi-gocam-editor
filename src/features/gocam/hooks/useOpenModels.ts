import { useMemo } from 'react'
import { showToast } from '@/@noctua.core/components/toast/toastSlice'
import { useAppDispatch } from '@/app/hooks'
import { MAX_OPEN_MODELS } from '../data/limits'
import { parseModelIds, stripModelPrefix } from '../services/addressParams'
import { useListParam } from './useListParam'

/** The open models. The page address is the only record of them. */
export const useOpenModels = () => {
  const dispatch = useAppDispatch()
  const [ids, updateIds] = useListParam('ids')
  const allIds = useMemo(() => parseModelIds(ids.join()), [ids])
  const modelIds = useMemo(() => allIds.slice(0, MAX_OPEN_MODELS), [allIds])

  /** Opens as many as fit, and says how many don't. Gives whether all did. */
  const addModels = (added: string[]) => {
    let leftOut: string[] = []
    updateIds(current => {
      const wanted = [...new Set([...current, ...added].map(stripModelPrefix))]
      const fitting = wanted.slice(0, MAX_OPEN_MODELS)
      leftOut = added.filter(id => !fitting.includes(stripModelPrefix(id)))
      return fitting
    })
    if (leftOut.length === 0) return true
    const count = leftOut.length === 1 ? '1 model was' : `${leftOut.length} models were`
    dispatch(
      showToast({
        message: `At most ${MAX_OPEN_MODELS} models can be open together. ${count} not opened.`,
        severity: 'warning',
        duration: 8000,
      })
    )
    return false
  }

  return {
    modelIds,
    /** How many more the page address has than can be open together. */
    leftOutCount: allIds.length - modelIds.length,
    addModels,
    removeModel: (removed: string) =>
      updateIds(current =>
        current.filter(id => stripModelPrefix(id) !== stripModelPrefix(removed))
      ),
  }
}
