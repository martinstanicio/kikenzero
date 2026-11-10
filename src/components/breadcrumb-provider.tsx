"use client";

import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

type BreadcrumbContextType = {
  overrides: Record<string, string>;
  setOverride: (path: string, label: string) => void;
};

const BreadcrumbContext = createContext<BreadcrumbContextType | null>(null);

export function BreadcrumbProvider({ children }: { children: React.ReactNode }) {
  const [overrides, setOverrides] = useState<Record<string, string>>({});

  const setOverride = useCallback((path: string, label: string) => {
    setOverrides((prev) => (prev[path] === label ? prev : { ...prev, [path]: label }));
  }, []);

  const value = useMemo(() => ({ overrides, setOverride }), [overrides, setOverride]);

  return <BreadcrumbContext.Provider value={value}>{children}</BreadcrumbContext.Provider>;
}

export function useBreadcrumb() {
  return useContext(BreadcrumbContext);
}

export function BreadcrumbTitle({ title }: { title: string }) {
  const pathname = usePathname();
  const context = useBreadcrumb();

  useEffect(() => {
    const normalizedPath =
      pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;

    context?.setOverride(normalizedPath, title);
  }, [pathname, title, context]);

  return null;
}
