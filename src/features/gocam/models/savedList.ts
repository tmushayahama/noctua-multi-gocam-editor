export interface ListedModel {
  id: string
  title: string
  state: string
}

/** Models that a curator keeps under a name. */
export interface SavedList {
  name: string
  models: ListedModel[]
  /** The join options, layout and viewer, as in the page address. Empty for models from a search. */
  view: string
  /** An ISO date and time. */
  savedAt: string
}
