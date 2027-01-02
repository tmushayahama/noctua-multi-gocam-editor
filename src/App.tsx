import type React from 'react'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { MantineProvider } from '@mantine/core'
import { Notifications } from '@mantine/notifications'
import { mantineTheme } from './@noctua.core/theme/mantineTheme'
import GlobalToast from './@noctua.core/components/toast/GlobalToast'
import Layout from './app/layout/Layout'
import PageError from './app/layout/PageError'
import MultiGocamEditor from './app/MultiGocamEditor'
import { AuthProvider } from './features/auth/authProvider'

const routes = [
  {
    path: '/',
    element: <Layout />,
    children: [{ path: '', element: <MultiGocamEditor />, errorElement: <PageError /> }],
  },
]

const router = createBrowserRouter(routes, {
  basename: import.meta.env.VITE_BASE_URL,
})

const App: React.FC = () => (
  <MantineProvider theme={mantineTheme}>
    <Notifications position="top-center" />
    <AuthProvider>
      <RouterProvider router={router} />
      <GlobalToast />
    </AuthProvider>
  </MantineProvider>
)

export default App
