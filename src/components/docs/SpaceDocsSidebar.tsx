import { useMemo, useState } from "react";
import { Icon as Iconify } from "@iconify/react";
import { Link, useLocation } from "react-router-dom";
import { NavItem, SidebarHeader, SidebarSearch, SidebarSection, Tree, type TreeNode } from "@chris/ui";
import { DOC_SPACES } from "@/lib/records/spaces";
import type { DocRecord } from "@/lib/records/doc-types";
import type { DocSection } from "@/components/docs/DocumentationPage";
import { flattenSections } from "@/components/docs/DocumentationPage";
import { useDocsNav } from "@/context/DocsNavContext";

const sectionNodeId = (doc: DocRecord, sectionId: string) => `${doc.href}#${sectionId}`;

/** The open doc's outline: every section is a link that scrolls to it on the page. */
function outlineNodes(doc: DocRecord, sections: DocSection[]): TreeNode[] {
  return sections.map((section) => ({
    id: sectionNodeId(doc, section.id),
    label: (
      <Link to={sectionNodeId(doc, section.id)} className="block truncate">
        {section.title}
      </Link>
    ),
    children: section.children?.length ? outlineNodes(doc, section.children) : undefined,
    defaultOpen: true,
  }));
}

/** Search results: matching sections as plain links, no outline. */
function hitNodes(doc: DocRecord, hits: DocSection[]): TreeNode[] {
  return hits.map((section) => ({
    id: sectionNodeId(doc, section.id),
    label: (
      <Link to={sectionNodeId(doc, section.id)} className="block truncate">
        {section.title}
      </Link>
    ),
  }));
}

function buildNodes(pathname: string, query: string): TreeNode[] {
  const q = query.trim().toLowerCase();
  return DOC_SPACES.flatMap((space) => {
    const spaceActive = pathname === space.href || space.docs.some((d) => d.href === pathname);

    const docNodes: TreeNode[] = space.docs.flatMap((doc) => {
      const docActive = pathname === doc.href;
      const icon = doc.cardIcon ? <Iconify icon={doc.cardIcon} className="size-4 shrink-0" /> : undefined;
      const link = (
        <Link to={doc.href} className="block truncate">
          {doc.cardTitle}
        </Link>
      );

      if (q) {
        const docHit = `${doc.cardTitle} ${space.title}`.toLowerCase().includes(q);
        const hits = flattenSections(doc.sections).filter((s) => s.title.toLowerCase().includes(q));
        if (!docHit && hits.length === 0) return [];
        return [{ id: doc.href, label: link, icon, open: true, children: hits.length ? hitNodes(doc, hits) : undefined }];
      }

      // Only the open doc unfolds: its sections show under it, the others stay closed leaves.
      return [
        {
          id: doc.href,
          label: link,
          icon,
          open: docActive,
          children: docActive && doc.sections.length ? outlineNodes(doc, doc.sections) : undefined,
        },
      ];
    });

    if (q && docNodes.length === 0 && !space.title.toLowerCase().includes(q)) return [];

    return [
      {
        id: space.href,
        label: (
          <Link to={space.href} className="block truncate">
            {space.title}
          </Link>
        ),
        icon: space.cardIcon ? <Iconify icon={space.cardIcon} className="size-4 shrink-0" /> : undefined,
        trailing: <span className="text-xs tabular-nums">{space.docs.length}</span>,
        // only the open space unfolds
        open: q ? true : spaceActive,
        children: docNodes,
      } satisfies TreeNode,
    ];
  });
}

/** The docs navigation: the same on every page, only the open space, doc and section change. */
export function SpaceDocsSidebar() {
  const { pathname } = useLocation();
  const { activeSectionId } = useDocsNav();
  const [query, setQuery] = useState("");
  const nodes = useMemo(() => buildNodes(pathname, query), [pathname, query]);

  const selectedId = useMemo(() => {
    const doc = DOC_SPACES.flatMap((s) => s.docs).find((d) => d.href === pathname);
    if (doc && activeSectionId && doc.sections.some((s) => s.id === activeSectionId)) {
      return sectionNodeId(doc, activeSectionId);
    }
    return pathname;
  }, [pathname, activeSectionId]);

  return (
    <>
      <SidebarHeader>Docs</SidebarHeader>
      <SidebarSearch value={query} onChange={setQuery} placeholder="Search docs" />
      <SidebarSection>
        {!query && (
          <Link to="/" className="contents">
            <NavItem icon="house" active={pathname === "/"} tabIndex={-1}>
              Home
            </NavItem>
          </Link>
        )}
      </SidebarSection>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {nodes.length === 0 ? (
          <p className="px-3 py-2 text-sm text-muted-foreground">Nothing matches “{query}”.</p>
        ) : (
          <Tree nodes={nodes} selectedId={selectedId} />
        )}
      </div>
    </>
  );
}
