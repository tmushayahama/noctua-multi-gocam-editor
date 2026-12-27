import type React from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import ModelPickerButtons from '@/features/gocam/components/ModelPickerButtons'
import { PLAIN_CANVAS_COLOR } from '@/features/pathway/graph/colors'
import Toolbar from './Toolbar'

const Layout: React.FC = () => {
  // Re-renders the toolbar when the address changes, because its links contain it.
  useLocation()

  return (
    <div
      className="flex h-screen w-full flex-col text-ink"
      style={{ backgroundColor: PLAIN_CANVAS_COLOR }}
    >
      <header className="relative z-20 h-14 shrink-0 bg-primary-800">
        <Toolbar>
          <ModelPickerButtons />
        </Toolbar>
      </header>
      <main className="min-h-0 flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  )
}

export default Layout
