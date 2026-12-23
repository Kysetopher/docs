import type { DocSection } from "@/components/docs/DocumentationPage";

/** Every section and sub-section, depth first. */
export function flattenSections(sections: DocSection[]): DocSection[] {
  return sections.flatMap((section) => [
    section,
    ...(section.children ? flattenSections(section.children) : []),
  ]);
}
