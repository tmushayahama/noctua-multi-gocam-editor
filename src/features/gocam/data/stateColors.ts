const STATE_COLORS: Record<string, string> = {
  development: 'bg-orange-100 text-amber-900 border-orange-300',
  production: 'bg-green-500/10 text-green-900 border-green-300',
  review: 'bg-lime-100 text-yellow-900 border-lime-300',
  delete: 'bg-red-100 text-red-800 border-red-300',
}

const DEFAULT_STATE_COLOR = 'bg-gray-100 text-gray-800 border-gray-300'

/** Tailwind classes for a model state's badge. */
export const getStateColor = (state: string): string => STATE_COLORS[state] ?? DEFAULT_STATE_COLOR
