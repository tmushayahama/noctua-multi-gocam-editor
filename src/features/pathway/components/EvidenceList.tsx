import type React from 'react'
import type { Evidence } from '@/features/gocam/models/cam'

const getReferenceUrl = (reference: string): string | null => {
  const [database, ...rest] = reference.split(':')
  const id = rest.join(':')
  if (database === 'PMID') return `https://pubmed.ncbi.nlm.nih.gov/${id}`
  if (database === 'DOI') return `https://doi.org/${id}`
  return null
}

const EvidenceItem: React.FC<{ evidence: Evidence }> = ({ evidence }) => {
  const url = getReferenceUrl(evidence.reference)
  return (
    <div className="text-xs text-ink-soft">
      {evidence.label}{' '}
      {url ? (
        <a className="underline" href={url} target="_blank" rel="noreferrer">
          {evidence.reference}
        </a>
      ) : (
        evidence.reference
      )}
      {evidence.with && ` with ${evidence.with}`}
    </div>
  )
}

/** The evidence one model gives for a term or relation. */
const EvidenceList: React.FC<{ evidence: Evidence[] }> = ({ evidence }) =>
  evidence.length > 0 ? (
    evidence.map(item => <EvidenceItem key={item.uid} evidence={item} />)
  ) : (
    <div className="text-xs text-ink-soft">No evidence</div>
  )

export default EvidenceList
