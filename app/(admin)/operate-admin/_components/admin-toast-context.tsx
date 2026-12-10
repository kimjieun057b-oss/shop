'use client';

import { createContext, useContext, type ReactNode } from 'react';

type AdminToastContextValue = {
  showToast: (message: string) => void;
};

const AdminToastContext = createContext<AdminToastContextValue | null>(null);

function AdminToastProvider({
  value,
  children,
}: {
  value: AdminToastContextValue;
  children: ReactNode;
}) {
  return (
    <AdminToastContext.Provider value={value}>
      {children}
    </AdminToastContext.Provider>
  );
}

function useAdminToastContext() {
  const ctx = useContext(AdminToastContext);
  if (!ctx) {
    throw new Error(
      'useAdminToastContext는 AdminToastProvider 내부에서만 사용할 수 있습니다.'
    );
  }
  return ctx;
}

export { AdminToastProvider, useAdminToastContext };
