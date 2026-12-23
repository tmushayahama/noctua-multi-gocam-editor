import { ENVIRONMENT } from '@/@noctua.core/data/constants'
import { useAppSelector } from '@/app/hooks'
import { selectBaristaToken } from '../slices/authSlice'
import { parameterize } from '../authServices'

/** Links that come back to the current address, so use them where an address change re-renders. */
export const useAuthUrls = () => {
  const baristaToken = useAppSelector(selectBaristaToken)

  const returnParams = { return: window.location.href }
  const tokenParams = { barista_token: baristaToken }

  return {
    loginUrl: `${ENVIRONMENT.globalBaristaLocation}/login?${parameterize(returnParams)}`,
    logoutUrl: `${ENVIRONMENT.globalBaristaLocation}/logout?${parameterize({
      ...tokenParams,
      ...returnParams,
    })}`,
    noctuaUrl: `${ENVIRONMENT.noctuaUrl}?${parameterize(tokenParams)}`,
  }
}
