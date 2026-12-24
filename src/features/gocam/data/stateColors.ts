const STATE_COLORS: Record<string, string> = {
  development: 'bg-amber-500',
  production: 'bg-emerald-600',
  review: 'bg-sky-500',
  delete: 'bg-red-600',
}

const DEFAULT_STATE_COLOR = 'bg-gray-400'

/** The Tailwind class for the dot of a model's state. */
export const getStateColor = (state: string): string => STATE_COLORS[state] ?? DEFAULT_STATE_COLOR
