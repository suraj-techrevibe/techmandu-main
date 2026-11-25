import { createCookieSessionStorage, type SessionStorage } from 'react-router';
import { ErrorResult } from '~/generated/graphql';

type SessionData = { activeOrderError: ErrorResult } & Record<string, any>;

/**
 * The secret that signed sessions before SESSION_SECRET existed. Still
 * accepted (not used to sign) so current carts and logins survive the switch;
 * remove it once those sessions have rotated.
 */
const LEGACY_SESSION_SECRET = 'awdbhbjahdbaw';

let sessionStorage: SessionStorage<SessionData> | undefined;

export async function getSessionStorage() {
  if (sessionStorage) return sessionStorage;
  const secret = process.env.SESSION_SECRET;
  if (!secret && process.env.NODE_ENV === 'production') {
    console.warn('SESSION_SECRET is not set; sessions are signed with the legacy secret.');
  }
  sessionStorage = createCookieSessionStorage<SessionData>({
    cookie: {
      name: 'vendure_remix_session',
      httpOnly: true,
      path: '/',
      sameSite: 'lax',
      // The first secret signs new cookies; all of them are accepted.
      secrets: secret ? [secret, LEGACY_SESSION_SECRET] : [LEGACY_SESSION_SECRET],
    },
  });
  return sessionStorage;
}
