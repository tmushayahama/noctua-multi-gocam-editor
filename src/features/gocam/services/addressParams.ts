const PREFIX = 'gomodel:'

/** Model IDs from text separated by spaces, commas or new lines, as `gomodel:…`, each once. */
export const parseModelIds = (text: string): string[] => {
  const ids = text.split(/[\s,]+/).map(id => id.replace(PREFIX, ''))
  return [...new Set(ids.filter(Boolean))].map(id => PREFIX + id)
}

export const stripModelPrefix = (modelId: string) => modelId.replace(PREFIX, '')

export const getListParam = (search: string, name: string): string[] =>
  (new URLSearchParams(search).get(name) ?? '').split(',').filter(Boolean)

/** The page's query string with this list in it, or left out when empty. The rest is kept. */
export const withListParam = (search: string, name: string, values: string[]): string => {
  const params = new URLSearchParams(search)
  if (values.length > 0) params.set(name, values.join(','))
  else params.delete(name)
  // The router still has the address from before login took the token out of it.
  params.delete('barista_token')
  // Joined by hand, because URLSearchParams would turn the commas into %2C.
  return [...params]
    .map(([key, value]) => {
      const list = value.split(',').map(encodeURIComponent).join(',')
      return `${encodeURIComponent(key)}=${list}`
    })
    .join('&')
}
