import type React from 'react'
import { ActionIcon, Button } from '@mantine/core'
import AnchoredMenu, { MenuItem } from '@/@noctua.core/components/menu/AnchoredMenu'
import { usePopover } from '@/@noctua.core/hooks/usePopover'
import { FaGithub } from 'react-icons/fa'
import { TbChevronDown } from 'react-icons/tb'
import { useAuth } from '@/features/auth/authProvider'
import { useAuthUrls } from '@/features/auth/hooks/useAuthUrls'
import { getProteinPath } from '@/features/pathway/graph/blobs'
import { getModelBead, MEMBRANE_COLOR } from '@/features/pathway/graph/colors'
import { useAppSelector } from '../hooks'
import { selectAuthUser } from '@/features/auth/slices/authSlice'
import { ENVIRONMENT, EXTERNAL_LINKS } from '@/@noctua.core/data/constants'

/** A cell with a protein of each of three models. */
const Mark: React.FC = () => (
  <svg viewBox="0 0 40 40" className="h-9 w-9 shrink-0" fill="none" aria-hidden="true">
    <circle cx="20" cy="20" r="17" fill={MEMBRANE_COLOR.inside} />
    <circle
      cx="20"
      cy="20"
      r="17"
      stroke={MEMBRANE_COLOR.head}
      strokeWidth="4.6"
      strokeDasharray="0 5.34"
      strokeLinecap="round"
    />
    {['M8 8', 'M18.5 10', 'M12 19'].map((place, index) => (
      <path
        key={place}
        d={getProteinPath(`mark ${index}`)}
        transform={`translate(${place.slice(1)}) scale(0.135)`}
        fill={getModelBead(index)}
        stroke="white"
        strokeWidth="9"
      />
    ))}
  </svg>
)

const Toolbar: React.FC = () => {
  const userMenu = usePopover()
  const helpMenu = usePopover()

  const { isLoggedIn } = useAuth()
  const { loginUrl, logoutUrl, noctuaUrl } = useAuthUrls()
  const user = useAppSelector(selectAuthUser)

  const { isDev, isBeta, isProd } = ENVIRONMENT

  const envLabel = isDev ? 'Development' : isBeta ? 'Beta' : null

  const logout = () => {
    window.location.href = logoutUrl
  }

  return (
    <div className="relative flex h-full items-center gap-3 px-4 text-white">
      <Mark />
      <div className="flex items-baseline gap-2 font-display text-xl whitespace-nowrap">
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
      </div>
      {!isProd && (
        <div className="flex items-center gap-2.5 text-[13px] whitespace-nowrap text-primary-100">
          {envLabel && (
            <span className="rounded-full bg-accent-500 px-2.5 py-0.5 font-bold text-primary-900">
              {envLabel}
            </span>
          )}
          <span className="hidden lg:inline">
            For testing. Use{' '}
            <a
              className="text-white underline hover:text-white"
              href={EXTERNAL_LINKS.NOCTUA_PRODUCTION}
              target="_blank"
              rel="noreferrer"
            >
              Noctua
            </a>{' '}
            for real work.
          </span>
        </div>
      )}

      <div className="ml-auto flex items-center gap-1">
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

      <div className="ml-2 hidden items-center gap-4 rounded-full bg-white px-4 py-0.5 md:flex">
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
