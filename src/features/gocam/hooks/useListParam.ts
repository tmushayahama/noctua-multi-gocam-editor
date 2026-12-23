import { useMemo } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { getListParam, withListParam } from '../services/addressParams'

/** A list in the page address, and a function to change it. */
export const useListParam = (name: string) => {
  const { search } = useLocation()
  const navigate = useNavigate()
  const values = useMemo(() => getListParam(search, name), [search, name])

  const update = (change: (values: string[]) => string[]) => {
    // Not `search`, which is one step behind when two clicks follow each other quickly.
    const current = window.location.search
    const next = withListParam(current, name, change(getListParam(current, name)))
    navigate({ search: next }, { replace: true })
  }
  return [values, update] as const
}
