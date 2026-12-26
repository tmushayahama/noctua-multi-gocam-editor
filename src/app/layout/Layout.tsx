import type React from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import ModelSearch from '@/features/gocam/components/ModelSearch'
import { INSIDE_COLOR } from '@/features/pathway/graph/colors'
import Toolbar from './Toolbar'

const Layout: React.FC = () => {
  // Re-renders the toolbar when the address changes, because its links contain it.
  useLocation()

  return (
    <div
      className="flex h-screen w-full flex-col text-ink"
      style={{ backgroundColor: INSIDE_COLOR.base }}
    >
      <header className="relative z-20 h-14 shrink-0 bg-primary-800">
        <Toolbar>
          <ModelSearch />
        </Toolbar>
      </header>
      <main className="min-h-0 flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  )
}

export default Layout
