import type React from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Toolbar from './Toolbar'

const Layout: React.FC = () => {
  // Re-renders the toolbar when the address changes, because its links contain it.
  useLocation()

  return (
    <div className="flex h-screen w-full flex-col bg-gray-100">
      <header className="h-12 shrink-0 border-b-2 border-b-primary-500">
        <Toolbar />
      </header>
      <main className="min-h-0 flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  )
}

export default Layout
