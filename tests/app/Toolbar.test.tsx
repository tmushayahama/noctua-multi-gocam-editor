import { screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import Toolbar from '@/app/layout/Toolbar'
import { AuthProvider } from '@/features/auth/authProvider'
import { renderWithProviders } from '@tests/test-utils'

const renderToolbar = () =>
  renderWithProviders(
    <AuthProvider>
      <Toolbar />
    </AuthProvider>
  )

const stubUserInfo = (body: unknown) =>
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => Response.json(body))
  )

describe('Toolbar', () => {
  beforeEach(() => {
    localStorage.clear()
    window.history.replaceState(null, '', '/')
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('names the app and offers a login without a token', () => {
    renderToolbar()
    expect(screen.getByText('Multi GO-CAM Editor')).toBeInTheDocument()
    expect(screen.getByText('Login').closest('a')).toHaveAttribute(
      'href',
      expect.stringContaining('/login?return=')
    )
  })

  it('shows the user for a valid barista_token and takes the token out of the URL', async () => {
    stubUserInfo({
      uri: 'https://orcid.org/0000-0000-0000-0000',
      token: 't',
      nickname: 'Test User',
    })
    window.history.replaceState(null, '', '/?barista_token=t')
    renderToolbar()
    expect(await screen.findByText('Test User')).toBeInTheDocument()
    expect(window.location.search).toBe('')
  })

  it('forgets a token Barista rejects', async () => {
    stubUserInfo({})
    localStorage.setItem('barista_token', 'bogus')
    renderToolbar()
    await vi.waitFor(() => expect(localStorage.getItem('barista_token')).toBeNull())
    expect(screen.getByText('Login')).toBeInTheDocument()
  })
})
