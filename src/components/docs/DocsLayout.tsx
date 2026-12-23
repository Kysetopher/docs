import { Outlet, useLocation } from "react-router-dom";
import { AppShell, Page, ResizableSidebar } from "@chris/ui";
import { SpaceDocsSidebar } from "@/components/docs/SpaceDocsSidebar";
import { DocsNavProvider, useDocsNav } from "@/context/DocsNavContext";

function DocsFrame() {
  const { title } = useDocsNav();
  const { pathname } = useLocation();
  // The window is exactly one screen tall, so the sidebar stays put and only the page scrolls.
  return (
    <div className="h-dvh overflow-hidden">
      <AppShell
        mobileTitle={title}
        sidebar={
          <ResizableSidebar storageKey="docs" defaultWidth={288}>
            <SpaceDocsSidebar />
          </ResizableSidebar>
        }
      >
        {/* keyed by page so each page starts at the top (a #hash link keeps the same pathname, so it still scrolls) */}
        <Page key={pathname} padding="none">
          <Outlet />
        </Page>
      </AppShell>
    </div>
  );
}

/** The one shell every docs page renders in: the same sidebar (and search) stays mounted while pages change. */
export function DocsLayout() {
  return (
    <DocsNavProvider>
      <DocsFrame />
    </DocsNavProvider>
  );
}
