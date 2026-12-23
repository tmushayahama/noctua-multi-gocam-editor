const PREFIX = 'gomodel:'

/** Model IDs from text separated by spaces, commas or new lines, as `gomodel:…`, each once. */
export const parseModelIds = (text: string): string[] => {
  const ids = text.split(/[\s,]+/).map(id => id.replace(PREFIX, ''))
  return [...new Set(ids.filter(Boolean))].map(id => PREFIX + id)
}

/** The page's query string with these models open, and everything else in it kept. */
export const withModelIds = (search: string, modelIds: string[]): string => {
  const params = new URLSearchParams(search)
  params.delete('ids')
  // The router still has the address from before login took the token out of it.
  params.delete('barista_token')
  // Joined by hand, because URLSearchParams would turn the commas into %2C.
  const ids = modelIds.map(id => encodeURIComponent(id.replace(PREFIX, ''))).join(',')
  return [ids && `ids=${ids}`, params.toString()].filter(Boolean).join('&')
}
