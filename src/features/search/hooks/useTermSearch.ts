import { useDebouncedValue } from '@mantine/hooks'
import type { TermScope } from '../slices/termSearchApiSlice'
import { useSearchTermsQuery } from '../slices/termSearchApiSlice'

const MIN_LENGTH = 3

/**
 * Terms with a name, a synonym or an ID like this text, and what to say when there are none.
 * The text can also be the name of what is chosen already, which needs no search.
 */
export const useTermSearch = (text: string, scope: TermScope, chosenLabel?: string) => {
  const typed = text.trim()
  const [searched] = useDebouncedValue(typed, 300)
  const isShort = searched.length < MIN_LENGTH
  const {
    currentData: results = [],
    isFetching,
    isError,
  } = useSearchTermsQuery(
    { text: searched, ...scope },
    { skip: isShort || searched === chosenLabel }
  )

  const getMessage = () => {
    if (isShort) return `Type at least ${MIN_LENGTH} letters.`
    if (isFetching || searched !== typed) return 'Searching...'
    return isError ? "Couldn't search." : 'Nothing found.'
  }
  return { results, message: getMessage() }
}
