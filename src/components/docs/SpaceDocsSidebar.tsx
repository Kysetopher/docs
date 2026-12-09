import { useMemo, useState } from "react";
import { Icon as Iconify } from "@iconify/react";
import { Link, useLocation } from "react-router-dom";
import { NavItem, SidebarHeader, SidebarSearch, SidebarSection, Tree, type TreeNode } from "@chris/ui";
import { DOC_SPACES } from "@/lib/records/spaces";

function buildNodes(currentPath: string, query: string): TreeNode[] {
  const q = query.trim().toLowerCase();
  return DOC_SPACES.flatMap((space) => {
    const docs = q
      ? space.docs.filter((d) => `${d.cardTitle} ${space.title}`.toLowerCase().includes(q))
      : space.docs;
    if (q && docs.length === 0 && !space.title.toLowerCase().includes(q)) return [];
    const active = currentPath === space.href || space.docs.some((d) => currentPath === d.href);
    return [
      {
        id: space.id,
        label: (
          <Link to={space.href} className="block truncate">
            {space.title}
          </Link>
        ),
        icon: space.cardIcon ? <Iconify icon={space.cardIcon} className="size-4 shrink-0" /> : undefined,
        trailing: <span className="text-xs tabular-nums">{space.docs.length}</span>,
        open: q ? true : active || undefined,
        children: docs.map((doc) => ({
          id: `${space.id}/${doc.id}`,
          label: (
            <Link to={doc.href} className="block truncate">
              {doc.cardTitle}
            </Link>
          ),
          icon: doc.cardIcon ? <Iconify icon={doc.cardIcon} className="size-4 shrink-0" /> : undefined,
        })),
      } satisfies TreeNode,
    ];
  });
}

export function SpaceDocsSidebar() {
  const { pathname } = useLocation();
  const [query, setQuery] = useState("");
  const nodes = useMemo(() => buildNodes(pathname, query), [pathname, query]);
  const selectedId = useMemo(() => {
    for (const space of DOC_SPACES) {
      if (pathname === space.href) return space.id;
      for (const doc of space.docs) if (pathname === doc.href) return `${space.id}/${doc.id}`;
    }
    return undefined;
  }, [pathname]);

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
