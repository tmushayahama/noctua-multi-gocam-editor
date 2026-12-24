/**
 * Chemicals so common that they would link nearly every model. The list of the GO wiki,
 * https://wiki.geneontology.org/Currency_chemicals, which has the form of each at pH 7.3.
 */
const AT_PH_7_3 = [
  'CHEBI:15377', // water
  'CHEBI:456215', // AMP
  'CHEBI:456216', // ADP
  'CHEBI:30616', // ATP
  'CHEBI:58115', // GMP
  'CHEBI:58189', // GDP
  'CHEBI:37565', // GTP
  'CHEBI:15378', // H+
  'CHEBI:15379', // dioxygen
  'CHEBI:16526', // carbon dioxide
  'CHEBI:43474', // phosphate
  'CHEBI:33019', // diphosphate
  'CHEBI:57540', // NAD+
  'CHEBI:57945', // NADH
  'CHEBI:58349', // NADP+
  'CHEBI:57783', // NADPH
  'CHEBI:57692', // FAD
  'CHEBI:58307', // FADH2
  'CHEBI:57287', // coenzyme A
]

/** Other forms of the same chemicals, which some models use. */
const OTHER_FORMS = [
  'CHEBI:16027', // AMP
  'CHEBI:16761', // ADP
  'CHEBI:15422', // ATP
  'CHEBI:17345', // GMP
  'CHEBI:17552', // GDP
  'CHEBI:15996', // GTP
  'CHEBI:18367', // phosphate
  'CHEBI:29888', // diphosphate
  'CHEBI:15846', // NAD+
  'CHEBI:16908', // NADH
  'CHEBI:18009', // NADP+
  'CHEBI:16474', // NADPH
  'CHEBI:16238', // FAD
  'CHEBI:15346', // coenzyme A
]

export const CURRENCY_CHEMICAL_IDS = [...AT_PH_7_3, ...OTHER_FORMS]
