declare global {
  interface Window {
    global_barista_location?: string
    global_golr_neo_server?: string
    global_minerva_definition_name?: string
    global_noctua_url?: string
    global_workbench_url?: string
  }
}

// The Noctua workbench host injects these globals at runtime; the fallbacks are for
// local development against a local Barista.
const appEnv: AppEnv = import.meta.env.VITE_APP_ENV ?? 'dev'

export const ENVIRONMENT = {
  appEnv,
  isDev: appEnv === 'dev',
  isBeta: appEnv === 'beta',
  isProd: appEnv === 'prod',

  globalBaristaLocation: window.global_barista_location ?? 'http://localhost:3400',
  globalMinervaDefinitionName: window.global_minerva_definition_name ?? 'minerva_local',
  globalGolrNeoServer: window.global_golr_neo_server ?? 'http://noctua-golr.berkeleybop.org/',
  noctuaUrl: window.global_noctua_url ?? window.location.origin,
  workbenchUrl: window.global_workbench_url ?? `${window.location.origin}/workbench/`,
}

export const EXTERNAL_LINKS = {
  ISSUES: 'https://github.com/tmushayahama/noctua-multi-gocam-editor/issues',
  NOCTUA_USERS_GUIDE:
    'https://docs.google.com/document/d/1a5YZBJrnJ9LKJxPVpXk62dJJGpHB2b9zH8-xr_Rm1Vs',
  GO_HOMEPAGE: 'http://geneontology.org/',
  ALLIANCE_GENOME: 'https://www.alliancegenome.org',
  NOCTUA_PRODUCTION: 'http://noctua.geneontology.org/',
}
