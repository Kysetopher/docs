import { AppShell, Button, Collapsible, NavItem, Page, ResizableSidebar, SidebarSection, Tree, type TreeNode } from "@chris/ui";
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Tag } from "@/components/ui/tag";
import type { DocTag } from "@/lib/records/tag-records";
import { Icon } from "@iconify/react";
import { type ReactNode } from "react";

export type DocSection = {
  id: string;
  title: string;
  summary?: ReactNode;
  tags?: DocTag[];
  content?: ReactNode;
  children?: DocSection[];
};

function buildHierarchy(sections: DocSection[]): TreeNode[] {
  return sections.map((section) => ({
    id: section.id,
    label: section.title,
    meta: { sectionId: section.id, tags: section.tags },
    children: section.children ? buildHierarchy(section.children) : undefined,
    defaultOpen: true,
  }));
}

function flattenSections(sections: DocSection[]): DocSection[] {
  return sections.flatMap((section) => [
    section,
    ...(section.children ? flattenSections(section.children) : []),
  ]);
}

function SectionContent({
  section,
  depth = 0,
}: {
  section: DocSection;
  depth?: number;
}) {
  const [open, setOpen] = useState(depth <= 1);

  // If content exists, it acts as the header and trigger
  const hasContent = !!section.content;
  const contentWithProps = hasContent && React.isValidElement(section.content)
    ? React.cloneElement(section.content as React.ReactElement, {
        isOpen: open,
        onToggle: () => setOpen((v) => !v)
      } as any)
    : section.content;

  return (
    <section
      id={section.id}
      className="scroll-mt-24 pb-1"
      aria-labelledby={`${section.id}-title`}
    >
      {/* HEADER ROW - Only show if NO content banner exists */}
      {!hasContent && (
        <header>
          <div className="flex items-start gap-3">
            <Button
              type="button"
              variant="ghost"
              className="h-6 w-6 p-0 shrink-0"
              aria-expanded={open}
              aria-controls={`${section.id}-content`}
              aria-label={`Toggle ${section.title}`}
              onClick={() => setOpen((v) => !v)}
            >
              <Icon
                icon="mdi:chevron-down"
                className="h-4 w-4"
                style={{
                  transition: "transform 200ms ease",
                  transform: open ? "rotate(180deg)" : "rotate(0deg)",
                }}
              />
            </Button>

            <div className="md:flex min-w-0 items-baseline gap-6">
              <p
                id={`${section.id}-title`}
                className="shrink-0 text-sm font-medium uppercase tracking-wide text-primary/80"
              >
                {section.title}
              </p>

              {section.summary ? (
                <div className="min-w-0 flex-1 text-left text-sm text-muted-foreground leading-relaxed">
                  {section.summary}
                </div>
              ) : null}
            </div>

            {section.tags && section.tags.length > 0 ? (
            <div className="ml-auto flex shrink-0 flex-wrap items-center justify-end gap-2 pt-0.5">
              {section.tags.map((tag) => (
                <Tag key={tag.id} tag={tag} />
              ))}
            </div>
          ) : null}
          </div>
        </header>
      )}

      {/* SECTION CONTENT (Banners/Heros) - Acts as the header if it exists */}
      {hasContent && (
        <div className="pb-2">
          {contentWithProps}
        </div>
      )}

      {/* COLLAPSIBLE CHILDREN */}
      <Collapsible open={open} onOpenChange={setOpen} className="pl-9">
        <div className="space-y-4 pt-2">
          {section.children && section.children.length > 0 ? (
            <div className="border-l border-border/60 pl-4">
              {section.children.map((child) => (
                <SectionContent key={child.id} section={child} depth={depth + 1} />
              ))}
            </div>
          ) : null}
        </div>
      </Collapsible>
    </section>
  );
}

export type DocumentationHeader = {
  title: string;
  description?: string;
  icon?: string;
  bannerImageUrl?: string;
  bannerImageAlt?: string;
};

export type DocumentationPageProps = {
  sections: DocSection[];
  header?: DocumentationHeader;
  banner?: ReactNode;
  backHref?: string;
  backLabel?: string;
};

export function DocumentationPage({
  sections,
  header = {
    title: "Product Implementation Planning",
    description:
      "A living reference for the astrology companion app. Update the documentation below to refresh the navigation automatically.",
  },
  banner,
  backHref = "/docs",
  backLabel = "Documentation Spaces",
}: DocumentationPageProps) {
  const [selectedId, setSelectedId] = useState<string>(sections[0]?.id ?? "");
  const navigate = useNavigate();

  const hierarchyNodes = useMemo(() => buildHierarchy(sections), [sections]);
  const allSections = useMemo(() => flattenSections(sections), [sections]);

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.hash) {
      const hash = window.location.hash.replace("#", "");
      if (hash) {
        const el = document.getElementById(hash);
        if (el) {
          setTimeout(() => {
            el.scrollIntoView({ behavior: "auto", block: "start" });
            setSelectedId(hash);
          }, 100);
        }
      }
    }
  }, []);

  useEffect(() => {
    if (allSections.length === 0) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible[0]?.target?.id) {
          setSelectedId(visible[0].target.id);
        }
      },
      { rootMargin: "-40% 0px -40% 0px", threshold: [0, 0.25, 0.5, 0.75, 1] }
    );

    allSections.forEach((section) => {
      const el = document.getElementById(section.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [allSections]);

  const handleSelect = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    setSelectedId(sectionId);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `#${sectionId}`);
    }
  };

  const tocNode = (node: TreeNode) => {
    const meta = (node.meta as { sectionId?: string; tags?: DocTag[] }) || {};
    const tags = meta.tags ?? [];
    return tags.length > 0 ? (
      <span className="flex min-w-0 items-center gap-2">
        <span className="truncate">{node.label}</span>
        <span className="ml-auto flex shrink-0 items-center gap-1.5">
          {tags.map((tag) => (
            <Tag key={tag.id} tag={tag} compact iconOnly borderless />
          ))}
        </span>
      </span>
    ) : (
      node.label
    );
  };

  return (
    <AppShell
      mobileTitle={header.title}
      sidebar={
        <ResizableSidebar storageKey="docs" defaultWidth={288}>
          <SidebarSection>
            <NavItem icon="arrow-left" onClick={() => navigate(backHref)}>
              {backLabel}
            </NavItem>
          </SidebarSection>
          <div className="min-h-0 flex-1 overflow-y-auto">
            <Tree
              nodes={hierarchyNodes}
              selectedId={selectedId}
              onSelect={(node) => {
                const id = (node.meta as { sectionId?: string } | undefined)?.sectionId;
                if (id) handleSelect(id);
              }}
              renderLabel={tocNode}
            />
          </div>
        </ResizableSidebar>
      }
    >
      <Page padding="none">
        {header.bannerImageUrl ? (
          <div className="overflow-hidden bg-background/30">
            <img
              src={header.bannerImageUrl}
              alt={header.bannerImageAlt ?? `${header.title} banner`}
              className="h-32 w-full object-cover sm:h-40 lg:h-48"
              loading="lazy"
            />
          </div>
        ) : banner ? (
          <div className="overflow-hidden">
            <div className="relative h-40 sm:h-48 lg:h-56">{banner}</div>
          </div>
        ) : null}

        <div className="mx-auto max-w-5xl px-6 py-6">
          <header className="space-y-3 pb-4">
            <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              {header.icon ? <Icon icon={header.icon} className="h-4 w-4 text-primary" /> : null}
              <span>{header.title}</span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight">{header.title}</h1>
            {header.description ? <p className="text-base text-muted-foreground">{header.description}</p> : null}
          </header>

          <div className="space-y-2">
            {sections.map((section) => (
              <SectionContent key={section.id} section={section} />
            ))}
          </div>
        </div>
      </Page>
    </AppShell>
  );
}

export default DocumentationPage;
