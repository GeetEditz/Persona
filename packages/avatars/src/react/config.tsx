"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";

export interface AvatarConfig {
  embedStyles?: boolean | "inline";
  nonce?: string;
}

const AvatarConfigContext = createContext<AvatarConfig>({});

export function PersonaProvider({ embedStyles, nonce, children }: AvatarConfig & { children: ReactNode }) {
  const value = useMemo(() => ({ embedStyles, nonce }), [embedStyles, nonce]);
  return <AvatarConfigContext.Provider value={value}>{children}</AvatarConfigContext.Provider>;
}

export const useAvatarConfig = () => useContext(AvatarConfigContext);
