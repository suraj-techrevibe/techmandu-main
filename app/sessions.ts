import { createCookieSessionStorage, type SessionStorage } from 'react-router';
import { ErrorResult } from '~/generated/graphql';

type SessionData = { activeOrderError: ErrorResult } & Record<string, any>;

let sessionStorage: SessionStorage<SessionData> | undefined;

export async function getSessionStorage() {
  sessionStorage ??= createCookieSessionStorage<SessionData>({
    cookie: {
      name: 'vendure_remix_session',
      httpOnly: true,
      path: '/',
      sameSite: 'lax',
      secrets: ['awdbhbjahdbaw'],
    },
  });
  return sessionStorage;
}
