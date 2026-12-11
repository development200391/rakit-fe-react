import React, { createContext, useContext } from 'react';

interface RakitRoleContextValue {
  role: string | null;
}

const RakitRoleContext = createContext<RakitRoleContextValue>({ role: null });

export function RakitRoleProvider({
  role,
  children,
}: {
  role: string | null;
  children: React.ReactNode;
}) {
  return (
    <RakitRoleContext.Provider value={{ role }}>
      {children}
    </RakitRoleContext.Provider>
  );
}

export function useRakitRole(): string | null {
  return useContext(RakitRoleContext).role;
}

export interface CanProps {
  /** Daftar role yang diizinkan (sinkron dengan RBAC `rakit_be_rust`). */
  roles: string[];
  /** Override role aktif jika tidak menggunakan `<RakitRoleProvider>`. */
  currentRole?: string | null;
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Permission Gate berbasis RBAC (`<Can roles={['owner', 'cashier']}>`).
 */
export function Can({ roles, currentRole, fallback = null, children }: CanProps) {
  const ctxRole = useRakitRole();
  const activeRole = currentRole !== undefined ? currentRole : ctxRole;

  if (!activeRole) {
    return <>{fallback}</>;
  }

  const allowed = roles.some((r) => r.toLowerCase() === activeRole.toLowerCase());
  return <>{allowed ? children : fallback}</>;
}
