/**
 * Chemicals so common that they would link nearly every model. The list of the GO wiki,
 * https://wiki.geneontology.org/Currency_chemicals, which has the form of each at pH 7.3. That one comes
 * first here, and then the other forms of the same chemical in ChEBI, which some models use.
 */
const CURRENCY_CHEMICALS = {
  water: ['CHEBI:15377', 'CHEBI:29412', 'CHEBI:16234'],
  AMP: ['CHEBI:456215', 'CHEBI:16027', 'CHEBI:40721'],
  ADP: ['CHEBI:456216', 'CHEBI:87518', 'CHEBI:16761'],
  ATP: ['CHEBI:30616', 'CHEBI:57299', 'CHEBI:237958', 'CHEBI:15422'],
  GMP: ['CHEBI:58115', 'CHEBI:17345'],
  GDP: ['CHEBI:58189', 'CHEBI:65180', 'CHEBI:17552'],
  GTP: ['CHEBI:37565', 'CHEBI:57600', 'CHEBI:15996'],
  'H+': ['CHEBI:15378'],
  dioxygen: ['CHEBI:15379', 'CHEBI:29793'],
  'carbon dioxide': ['CHEBI:16526'],
  phosphate: ['CHEBI:43474', 'CHEBI:39745', 'CHEBI:26078', 'CHEBI:35780', 'CHEBI:18367'],
  diphosphate: ['CHEBI:33019', 'CHEBI:45212', 'CHEBI:33017', 'CHEBI:29888', 'CHEBI:18361'],
  'NAD+': ['CHEBI:57540', 'CHEBI:15846', 'CHEBI:44215'],
  NADH: ['CHEBI:57945', 'CHEBI:16908'],
  'NADP+': ['CHEBI:58349', 'CHEBI:18009', 'CHEBI:44409'],
  NADPH: ['CHEBI:57783', 'CHEBI:16474'],
  FAD: ['CHEBI:57692', 'CHEBI:16238'],
  FADH2: ['CHEBI:58307', 'CHEBI:17877'],
  'coenzyme A': ['CHEBI:57287', 'CHEBI:15346'],
}

export const CURRENCY_CHEMICAL_IDS = Object.values(CURRENCY_CHEMICALS).flat()

/** The form that the GO wiki has, for each other form. */
export const USUAL_FORMS = new Map(
  Object.values(CURRENCY_CHEMICALS).flatMap(([usual, ...others]) => others.map(id => [id, usual]))
)
