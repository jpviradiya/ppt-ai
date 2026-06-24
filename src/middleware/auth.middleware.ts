import { auth } from '@/lib/auth'
import { AUTH_LOGIN_PATH, isLoginPath, isPublicPath } from '@/lib/auth-paths'
import { redirect } from '@tanstack/react-router'

import { createMiddleware } from '@tanstack/react-start'
import { getRequestHeaders } from '@tanstack/react-start/server'

// Kept here so it’s obvious what we consider public.
// `isPublicPath` is the actual check used below.
// (List lives in `src/lib/auth-paths.ts`)

export const authFnMiddleware = createMiddleware({ type: 'function' }).server(
  async ({ next }) => {
    const headers = getRequestHeaders()
    const session = await auth.api.getSession({ headers })

    if (!session) throw redirect({ to: AUTH_LOGIN_PATH })

    return next({ context: { session } })
  },
)
