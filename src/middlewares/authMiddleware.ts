import { auth } from '#/lib/auth';
import { isLoginPath } from '#/lib/auth-paths';
import { createMiddleware } from '@tanstack/react-start';
import { getRequestHeaders } from '@tanstack/react-start/server';


export const authMiddleware = createMiddleware({ type: 'request' }).server(
  async ({ request, next }) => {
    const headers = getRequestHeaders();
    const session = await auth.api.getSession({ headers });
    const { pathname } = new URL(request.url);

    if (session && isLoginPath(pathname)) throw redirect({ to: "/" });


  }
);
