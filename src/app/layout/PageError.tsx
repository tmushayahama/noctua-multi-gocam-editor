import type React from 'react'
import { Button } from '@mantine/core'

/** In place of the page when drawing it fails. */
const PageError: React.FC = () => (
  <div role="alert" className="flex h-full flex-col items-center justify-center gap-3 p-6">
    <h1 className="text-xl font-bold">Something went wrong</h1>
    <p>Reload the page to go on. The same models will open, but what you had not saved is lost.</p>
    <Button onClick={() => window.location.reload()}>Reload the page</Button>
  </div>
)

export default PageError
