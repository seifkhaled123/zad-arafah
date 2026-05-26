import { createContext, useContext } from 'react';
import { useInstallPrompt } from '../hooks/useInstallPrompt.js';

const Ctx = createContext(null);

export function InstallProvider({ children }) {
  const value = useInstallPrompt();
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useInstallPromptCtx() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useInstallPromptCtx must be used inside InstallProvider');
  return v;
}
