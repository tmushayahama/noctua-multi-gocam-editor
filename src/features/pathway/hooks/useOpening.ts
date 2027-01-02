import { useLocalStorage } from '@mantine/hooks'
import type { Opening } from '../graph/graphCanvas'

/** What the graph opens on. It is how somebody likes to work, so it is kept in the browser and not in a shared link. */
export const useOpening = () => {
  const [stored, setOpening] = useLocalStorage<Opening>({
    key: 'multi-gocam-opening',
    defaultValue: 'auto',
    getInitialValueInEffect: false,
  })
  const opening: Opening = stored === 'whole' ? 'whole' : 'auto'
  return { opening, setOpening }
}
