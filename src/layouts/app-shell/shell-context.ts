import { createContext, useContext } from 'react';

/** True inside AppShell, so legacy page wrappers can step aside. */
export const ShellContext = createContext(false);

export function useInsideAppShell(): boolean {
  return useContext(ShellContext);
}
