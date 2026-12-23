import type React from 'react'
import type { ReactNode } from 'react'
import { createContext, useContext } from 'react'
import { useAuthSetup } from './hooks/useAuthSetup'

interface AuthContextType {
  isLoggedIn: boolean
  isInitialized: boolean
}

const AuthContext = createContext<AuthContextType | null>(null)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

interface AuthProviderProps {
  children: ReactNode
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const { isLoggedIn, isInitialized } = useAuthSetup()

  const value = {
    isLoggedIn,
    isInitialized,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
