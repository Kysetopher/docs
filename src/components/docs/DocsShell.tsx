import { type ReactNode } from "react";
import { AppShell, Page, ResizableSidebar } from "@chris/ui";
import { SpaceDocsSidebar } from "@/components/docs/SpaceDocsSidebar";

type DocsShellProps = {
  children: ReactNode;
};

/** The docs home and space pages: spaces/docs navigation on the left, the page scrolling on the right. */
export function DocsShell({ children }: DocsShellProps) {
  return (
    <AppShell
      mobileTitle="Docs"
      sidebar={
        <ResizableSidebar storageKey="docs" defaultWidth={288}>
          <SpaceDocsSidebar />
        </ResizableSidebar>
      }
    >
      <Page padding="none">{children}</Page>
    </AppShell>
  );
}
