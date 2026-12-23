import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

type DocsNav = {
  /** Title shown in the mobile top bar. */
  title: string;
  setTitle: (title: string) => void;
  /** The section of the open doc that is on screen (scroll spy). */
  activeSectionId: string | undefined;
  setActiveSectionId: (id: string | undefined) => void;
};

const DocsNavContext = createContext<DocsNav | null>(null);

/** Lives above every docs page, so the sidebar and its search survive navigation. */
export function DocsNavProvider({ children }: { children: ReactNode }) {
  const [title, setTitle] = useState("Docs");
  const [activeSectionId, setActiveSectionId] = useState<string | undefined>(undefined);
  const value = useMemo(
    () => ({ title, setTitle, activeSectionId, setActiveSectionId }),
    [title, activeSectionId],
  );
  return <DocsNavContext.Provider value={value}>{children}</DocsNavContext.Provider>;
}

export function useDocsNav() {
  const ctx = useContext(DocsNavContext);
  if (!ctx) throw new Error("useDocsNav must be used inside DocsNavProvider");
  return ctx;
}

/** Sets the mobile top-bar title while a page is shown. */
export function useDocsTitle(title: string) {
  const { setTitle } = useDocsNav();
  useEffect(() => {
    setTitle(title);
    return () => setTitle("Docs");
  }, [title, setTitle]);
}
