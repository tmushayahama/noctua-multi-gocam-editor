import { describe, expect, it } from 'vitest'
import { disableShellStylesheets } from '@/@noctua.core/theme/shellStyles'

const docWithStylesheets = (...hrefs: string[]) => {
  const doc = document.implementation.createHTMLDocument()
  for (const href of hrefs) {
    const link = doc.createElement('link')
    link.rel = 'stylesheet'
    link.href = href
    doc.head.append(link)
  }
  return doc
}

describe('disableShellStylesheets', () => {
  it("picks out the Noctua shell's stylesheets and leaves the app's own", () => {
    const doc = docWithStylesheets(
      'https://noctua.example/css/bootstrap.min.css',
      'https://noctua.example/css/bbop.css',
      'https://noctua.example/workbench/noctua-multi-gocam-editor/assets/css/index-abc.css'
    )
    const disabled = disableShellStylesheets(doc).map(l => l.href.split('/').pop())
    expect(disabled).toEqual(['bootstrap.min.css', 'bbop.css'])
  })
})
