import { Collapsible, Button } from "@chris/ui";
import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Tag } from "@/components/ui/tag";
import type { DocTag } from "@/lib/records/tag-records";
import { Icon } from "@iconify/react";
import { type ReactNode } from "react";
import { useDocsNav, useDocsTitle } from "@/context/DocsNavContext";
import { flattenSections } from "@/components/docs/doc-sections";

export type DocSection = {
  id: string;
  title: string;
  summary?: ReactNode;
  tags?: DocTag[];
  content?: ReactNode;
  children?: DocSection[];
};

/** Props a banner receives when it acts as the section's header and trigger. */
type SectionToggleProps = { isOpen: boolean; onToggle: () => void };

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
  // Only components take the toggle props; a plain DOM element would receive them as attributes.
  const contentWithProps =
    hasContent && React.isValidElement<Partial<SectionToggleProps>>(section.content) && typeof section.content.type !== "string"
      ? React.cloneElement(section.content, {
          isOpen: open,
          onToggle: () => setOpen((v) => !v),
        })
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
};

/**
 * One doc's page. Rendered inside the shared docs layout, whose sidebar shows this doc's outline
 * and gets the active section from here (scroll spy and #hash links).
 */
export function DocumentationPage({
  sections,
  header = {
    title: "Product Implementation Planning",
    description:
      "A living reference for the astrology companion app. Update the documentation below to refresh the navigation automatically.",
  },
  banner,
}: DocumentationPageProps) {
  const { hash } = useLocation();
  const { setActiveSectionId } = useDocsNav();
  const allSections = React.useMemo(() => flattenSections(sections), [sections]);
  useDocsTitle(header.title);

  // Start on the first section; a #hash (from the sidebar or a link) takes over below.
  useEffect(() => {
    setActiveSectionId(sections[0]?.id);
  }, [sections, setActiveSectionId]);

  useEffect(() => {
    const id = hash.replace("#", "");
    if (!id) return undefined;
    const el = document.getElementById(id);
    if (!el) return undefined;
    const timer = window.setTimeout(() => {
      el.scrollIntoView({ behavior: "auto", block: "start" });
      setActiveSectionId(id);
    }, 100);
    return () => window.clearTimeout(timer);
  }, [hash, setActiveSectionId]);

  useEffect(() => {
    if (allSections.length === 0) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible[0]?.target?.id) {
          setActiveSectionId(visible[0].target.id);
        }
      },
      { rootMargin: "-40% 0px -40% 0px", threshold: [0, 0.25, 0.5, 0.75, 1] }
    );

    allSections.forEach((section) => {
      const el = document.getElementById(section.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [allSections, setActiveSectionId]);

  const media = header.bannerImageUrl ? (
    <img
      src={header.bannerImageUrl}
      alt={header.bannerImageAlt ?? `${header.title} banner`}
      className="absolute inset-0 h-full w-full object-cover"
      loading="lazy"
    />
  ) : (
    banner
  );

  return (
    <>
      {media ? (
        // The splash is the banner: title at the top, description at the bottom, over it.
        <section className="relative isolate h-64 overflow-hidden sm:h-72 lg:h-80">
          <div className="absolute inset-0 opacity-85">{media}</div>
          <div className="absolute inset-0 bg-gradient-to-b from-background/10 via-background/35 to-background" />
          <header className="relative z-10 mx-auto flex h-full max-w-5xl flex-col justify-between gap-6 px-6 py-8">
            <div className="flex items-center gap-3">
              {header.icon ? <Icon icon={header.icon} className="h-7 w-7 shrink-0 text-primary" /> : null}
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{header.title}</h1>
            </div>
            {header.description ? (
              <p className="max-w-3xl text-base text-foreground/85">{header.description}</p>
            ) : null}
          </header>
        </section>
      ) : (
        <header className="mx-auto max-w-5xl space-y-3 px-6 pt-6 pb-4">
          <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            {header.icon ? <Icon icon={header.icon} className="h-4 w-4 text-primary" /> : null}
            <span>{header.title}</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">{header.title}</h1>
          {header.description ? <p className="text-base text-muted-foreground">{header.description}</p> : null}
        </header>
      )}

      <div className="mx-auto max-w-5xl px-6 py-6">
        <div className="space-y-2">
          {sections.map((section) => (
            <SectionContent key={section.id} section={section} />
          ))}
        </div>
      </div>
    </>
  );
}

export default DocumentationPage;
