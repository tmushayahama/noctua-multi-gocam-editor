import type React from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { getCrowdImage } from '@/features/pathway/graph/blobs'
import { INSIDE_COLOR, OUTSIDE_COLOR } from '@/features/pathway/graph/colors'
import Membrane from './Membrane'
import Toolbar from './Toolbar'

const OUTSIDE = {
  backgroundColor: OUTSIDE_COLOR.base,
  backgroundImage: getCrowdImage(OUTSIDE_COLOR.crowd),
}

const Layout: React.FC = () => {
  // Re-renders the toolbar when the address changes, because its links contain it.
  useLocation()

  return (
    <div
      className="flex h-screen w-full flex-col text-ink"
      style={{ backgroundColor: INSIDE_COLOR.base }}
    >
      <header className="relative z-20 h-13 shrink-0" style={OUTSIDE}>
        <Membrane />
        <Toolbar />
      </header>
      <main className="min-h-0 flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  )
}

export default Layout
