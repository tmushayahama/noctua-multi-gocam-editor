/** Noctua ends gene names with a species code, as in "GNB5 Hsap". The code is empty without one. */
export const splitName = (label: string): { name: string; code: string } => {
  const code = /^.+ ([A-Z][a-z]{3})$/.exec(label)?.[1] ?? ''
  return { name: code ? label.slice(0, -code.length - 1) : label, code }
}
