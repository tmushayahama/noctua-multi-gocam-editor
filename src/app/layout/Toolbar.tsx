import type React from 'react'
import type { PropsWithChildren } from 'react'
import { ActionIcon, Button } from '@mantine/core'
import AnchoredMenu, { MenuItem } from '@/@noctua.core/components/menu/AnchoredMenu'
import { usePopover } from '@/@noctua.core/hooks/usePopover'
import { FaGithub } from 'react-icons/fa'
import { TbChevronDown } from 'react-icons/tb'
import { useAuth } from '@/features/auth/authProvider'
import { useAuthUrls } from '@/features/auth/hooks/useAuthUrls'
import { useAppSelector } from '../hooks'
import { selectAuthUser } from '@/features/auth/slices/authSlice'
import { ENVIRONMENT, EXTERNAL_LINKS } from '@/@noctua.core/data/constants'

/** Two models, and in gold where they meet. */
const Mark: React.FC = () => (
  <svg viewBox="0 0 40 28" className="h-8 w-11 shrink-0" aria-hidden="true">
    <circle cx="14" cy="14" r="13" className="fill-primary-300" />
    <circle cx="26" cy="14" r="13" className="fill-primary-100" />
    <path d="M20 2.47A13 13 0 0 1 20 25.53A13 13 0 0 1 20 2.47Z" className="fill-accent-500" />
  </svg>
)

/** `children` go in the middle. */
const Toolbar: React.FC<PropsWithChildren> = ({ children }) => {
  const userMenu = usePopover()
  const helpMenu = usePopover()

  const { isLoggedIn } = useAuth()
  const { loginUrl, logoutUrl, noctuaUrl } = useAuthUrls()
  const user = useAppSelector(selectAuthUser)

  const { isDev, isBeta, isProd } = ENVIRONMENT

  const envLabel = isDev ? '(dev)' : isBeta ? '(beta)' : null

  const logout = () => {
    window.location.href = logoutUrl
  }

  return (
    <div className="relative flex h-full items-center gap-3 px-4 text-white">
      <Mark />
      <div className="whitespace-nowrap">
        <div className="flex items-baseline gap-1.5 font-display text-lg leading-6">
          <a
            className="font-bold text-accent-500 no-underline hover:text-white"
            href={noctuaUrl}
            target="_blank"
            rel="noreferrer"
          >
            Noctua
          </a>
          <a
            className="font-semibold text-white no-underline hover:text-white"
            // The current URL, so a new tab opens the same view.
            href={window.location.href}
          >
            Multi GO-CAM Editor
          </a>
          {envLabel && <span className="text-accent-300">{envLabel}</span>}
        </div>
        {!isProd && (
          <div className="text-2xs text-primary-100 italic">
            Testing Version. Visit{' '}
            <a
              className="text-white underline hover:text-white"
              href={EXTERNAL_LINKS.NOCTUA_PRODUCTION}
              target="_blank"
              rel="noreferrer"
            >
              Noctua
            </a>{' '}
            for production version
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-1 justify-center px-3">{children}</div>

      <div className="flex items-center gap-1">
        <ActionIcon
          component="a"
          href={EXTERNAL_LINKS.ISSUES}
          target="_blank"
          rel="noreferrer"
          size="lg"
          className="text-white hover:bg-white/15"
          aria-label="Report an issue"
          title="Report an issue"
        >
          <FaGithub size={17} />
        </ActionIcon>
        <Button
          variant="subtle"
          className="text-white hover:bg-white/15"
          onClick={e => helpMenu.open(e.currentTarget)}
        >
          Help
        </Button>
        <AnchoredMenu anchorEl={helpMenu.anchor} open={helpMenu.isOpen} onClose={helpMenu.close}>
          <MenuItem href={EXTERNAL_LINKS.NOCTUA_USERS_GUIDE} onClick={helpMenu.close}>
            Noctua User&apos;s Guide
          </MenuItem>
        </AnchoredMenu>
        {isLoggedIn && user ? (
          <>
            <Button
              variant="subtle"
              className="h-10 text-white hover:bg-white/15"
              rightSection={<TbChevronDown />}
              onClick={e => userMenu.open(e.currentTarget)}
            >
              <span className="flex max-w-[150px] flex-col items-start leading-4">
                <span className="max-w-full truncate">{user.name}</span>
                <span className="max-w-full truncate text-2xs font-normal text-primary-100">
                  {user.group?.label}
                </span>
              </span>
            </Button>
            <AnchoredMenu
              anchorEl={userMenu.anchor}
              open={userMenu.isOpen}
              onClose={userMenu.close}
              placement="bottom-end"
            >
              <MenuItem onClick={logout}>
                <span data-pw="noc-logout-button">Logout</span>
              </MenuItem>
            </AnchoredMenu>
          </>
        ) : (
          <Button
            component="a"
            href={loginUrl}
            className="ml-1 bg-accent-500 text-primary-900 hover:bg-white"
            data-pw="noc-login-button"
          >
            Login
          </Button>
        )}
      </div>

      <div className="ml-1 hidden items-center gap-4 rounded-full bg-white px-4 py-0.5 min-[1200px]:flex">
        <a href={EXTERNAL_LINKS.GO_HOMEPAGE} target="_blank" rel="noreferrer">
          <img
            src="assets/images/logos/go-logo.large.png"
            alt="GO Logo"
            className="h-7 max-w-none"
          />
        </a>
        <a href={EXTERNAL_LINKS.ALLIANCE_GENOME} target="_blank" rel="noreferrer">
          <img
            src="assets/images/logos/alliance-logo.png"
            alt="Alliance Logo"
            className="h-8 max-w-none"
          />
        </a>
      </div>
    </div>
  )
}

export default Toolbar
