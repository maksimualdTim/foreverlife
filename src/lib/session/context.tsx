'use client';

import { createContext, useContext } from 'react';

import type { SessionData } from './types';

const SessionContext = createContext<SessionData | null>(null);

export const SessionProvider = SessionContext.Provider;

/** The visitor (account, region, cart size, impersonation) and page language. */
export function useSession(): SessionData {
  const session = useContext(SessionContext);

  if (session === null) {
    throw new Error('useSession must be used inside the app providers.');
  }

  return session;
}
