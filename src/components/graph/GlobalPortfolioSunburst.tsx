import { useEffect, useRef, useState } from "react";
import * as d3 from "d3";
import { SALES_REFERENCES } from "@/lib/records/sales/target-sections";

/** The fields of a sales reference card that the sunburst's tooltip shows (not every card has each one). */
type SalesReference = {
  href?: string;
  title: string;
  note?: string;
  metadata?: Record<string, string>;
  painPoints?: string[];
  sellingStrategy?: string;
  photo?: { src: string };
};

/** Looks up a target's reference card by id (the sales targets' data is keyed by id). */
const referenceFor = (id: string | undefined): SalesReference | undefined =>
  id ? (SALES_REFERENCES as Record<string, SalesReference | undefined>)[id] : undefined;

export type SunburstNode = {
  name: string;
  targetId?: string;
  sectionId?: string;
  value?: number;
  children?: SunburstNode[];
  color?: string;
};

/** A d3 partition node, with the dotted id the sunburst uses to match a node's descendants. */
type PartitionNode = d3.HierarchyRectangularNode<SunburstNode> & { id: string };

type GlobalPortfolioSunburstProps = {
  data: SunburstNode;
  height?: number;
};

const FLAG_MAP: Record<string, string> = {
  "Singapore": "https://flagcdn.com/w320/sg.png",
  "Indonesia": "https://flagcdn.com/w320/id.png",
  "Thailand & Malaysia": "https://flagcdn.com/w320/th.png",
  "Japan & Korea": "https://flagcdn.com/w320/jp.png",
  "Australia": "https://flagcdn.com/w320/au.png",
  "Europe & UK": "https://flagcdn.com/w320/eu.png"
};

const SECTOR_IMAGE_MAP: Record<string, string> = {
  "Hotels & Spas": "/assets/sales/hospitality_premium.png",
  "Travel": "/assets/sales/hospitality_premium.png",
  "Institutional": "/assets/sales/institutional_premium.png",
  "Manufacturing": "/assets/sales/manufacturing_premium.png",
  "Construction": "/assets/sales/construction_premium.png",
  "Events": "/assets/sales/events_premium.png",
  "Marketplaces": "/assets/sales/events_premium.png"
};

const CATEGORY_ICON_MAP: Record<string, string> = {
  "Infrastructure": "https://api.iconify.design/mdi:office-building.svg?color=white",
  "Service": "https://api.iconify.design/mdi:account-group.svg?color=white"
};

export function GlobalPortfolioSunburst({ data, height = 700 }: GlobalPortfolioSunburstProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const observer = new ResizeObserver((entries) => {
      const nextWidth = Math.floor(entries[0]?.contentRect.width ?? 0);
      setWidth(nextWidth);
    });

    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!svgRef.current || width === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const defs = svg.append("defs");

    // Flags for depth 1
    Object.entries(FLAG_MAP).forEach(([name, url]) => {
      const patternId = `flag-${name.replace(/[^a-z0-9]/gi, '-').toLowerCase()}`;
      const pattern = defs.append("pattern")
        .attr("id", patternId)
        .attr("patternUnits", "objectBoundingBox")
        .attr("width", 1)
        .attr("height", 1);
      
      pattern.append("image")
        .attr("href", url)
        .attr("width", 200)
        .attr("height", 120)
        .attr("preserveAspectRatio", "xMidYMid slice")
        .attr("opacity", 0.4);
    });

    // Sector Images for depth 3
    Object.entries(SECTOR_IMAGE_MAP).forEach(([name, url]) => {
      const patternId = `sector-${name.replace(/[^a-z0-9]/gi, '-').toLowerCase()}`;
      const pattern = defs.append("pattern")
        .attr("id", patternId)
        .attr("patternUnits", "objectBoundingBox")
        .attr("width", 1)
        .attr("height", 1);
      
      pattern.append("image")
        .attr("href", url)
        .attr("width", 300)
        .attr("height", 200)
        .attr("preserveAspectRatio", "xMidYMid slice")
        .attr("opacity", 0.3);
    });

    const radius = Math.min(width, height) / 2;
    const g = svg.append("g")
      .attr("transform", `translate(${width / 2},${height / 2})`);

    const partition = d3.partition<SunburstNode>()
      .size([2 * Math.PI, radius]);

    const root = d3.hierarchy(data)
      .sum(d => d.value || 1)
      .sort((a, b) => (b.value || 0) - (a.value || 0));

    root.each((node) => {
      (node as PartitionNode).id = node.ancestors().reverse().map((a) => a.data.name).join("/");
    });

    partition(root);
    const nodes = root.descendants() as PartitionNode[];

    const arc = d3.arc<d3.HierarchyRectangularNode<SunburstNode>>()
      .startAngle(d => d.x0)
      .endAngle(d => d.x1)
      .padAngle(d => Math.min((d.x1 - d.x0) / 2, 0.005))
      .padRadius(radius / 2)
      .innerRadius(d => d.y0)
      .outerRadius(d => d.y1 - 1);

    const color = d3.scaleOrdinal(d3.quantize(d3.interpolateRainbow, root.children?.length || 10));
    const tooltip = d3.select(tooltipRef.current);

    const visualGroup = g.append("g").attr("class", "visual-segments");
    const categoryIconGroup = g.append("g").attr("class", "category-icons");
    const leafIconGroup = g.append("g").attr("class", "leaf-icons");
    const hitGroup = g.append("g").attr("class", "hit-areas");

    // Create clip-paths for target leaves
    nodes.filter(d => d.depth === 4).forEach((d, i) => {
      defs.append("clipPath")
        .attr("id", `clip-${i}`)
        .append("path")
        .attr("d", arc(d));
    });

    const visualPaths = visualGroup.selectAll("path")
      .data(nodes.filter(d => d.depth > 0))
      .join("path")
      .attr("fill", (d: PartitionNode) => {
        if (d.depth === 1) {
          const patternId = `flag-${d.data.name.replace(/[^a-z0-9]/gi, '-').toLowerCase()}`;
          if (FLAG_MAP[d.data.name]) return `url(#${patternId})`;
          return color(d.data.name);
        }
        if (d.depth === 3) {
          const patternId = `sector-${d.data.name.replace(/[^a-z0-9]/gi, '-').toLowerCase()}`;
          if (SECTOR_IMAGE_MAP[d.data.name]) return `url(#${patternId})`;
        }
        // every segment takes its colour from its region (the depth-1 ancestor)
        const regionName = d.ancestors().find((a) => a.depth === 1)?.data.name ?? "";
        return d3.interpolateRgb(color(regionName), "#000")(d.depth === 4 ? 0.5 : d.depth === 3 ? 0.3 : 0.1);
      })
      .attr("fill-opacity", d => (d.depth === 1 ? 0.9 : d.depth === 3 ? 0.6 : 0.4))
      .attr("stroke", "#fff")
      .attr("stroke-width", 0.5)
      .attr("stroke-opacity", 0.1)
      .attr("d", (d: PartitionNode) => arc(d));

    // Render Category Icons (depth 2)
    const catIcons = categoryIconGroup.selectAll("image")
      .data(nodes.filter(d => d.depth === 2))
      .join("image")
      .attr("xlink:href", (d: PartitionNode) => CATEGORY_ICON_MAP[d.data.name] || null)
      .attr("width", 24)
      .attr("height", 24)
      .attr("x", (d: PartitionNode) => arc.centroid(d)[0] - 12)
      .attr("y", (d: PartitionNode) => arc.centroid(d)[1] - 12)
      .attr("pointer-events", "none")
      .attr("opacity", 0.8)
      .attr("class", "category-icon");

    // Render Leaf Icons (depth 4)
    const leafIcons = leafIconGroup.selectAll("image")
      .data(nodes.filter(d => d.depth === 4))
      .join("image")
      .attr("xlink:href", (d: PartitionNode) => {
        const ref = referenceFor(d.data.targetId);
        if (ref?.href) {
          const domain = new URL(ref.href).hostname;
          return `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;
        }
        return null;
      })
      .attr("width", 32)
      .attr("height", 32)
      .attr("x", (d: PartitionNode) => arc.centroid(d)[0] - 16)
      .attr("y", (d: PartitionNode) => arc.centroid(d)[1] - 16)
      .attr("clip-path", (_d: PartitionNode, i: number) => `url(#clip-${i})`)
      .attr("pointer-events", "none")
      .attr("opacity", 0.95)
      .attr("class", "leaf-brand-icon");

    hitGroup.selectAll("path")
      .data(nodes.filter(d => d.depth > 0))
      .join("path")
      .attr("d", (d: PartitionNode) => arc(d))
      .attr("fill", "transparent")
      .style("cursor", "crosshair")
      .on("mouseenter", function(_event: MouseEvent, d: PartitionNode) {
        const offset = 25;
        const descendants = d.descendants();
        const descendantIds = new Set(descendants.map((desc: PartitionNode) => desc.id));
        const angle = (d.x0 + d.x1) / 2;
        const tx = Math.sin(angle) * offset;
        const ty = -Math.cos(angle) * offset;

        visualPaths.filter((node: PartitionNode) => descendantIds.has(node.id))
          .interrupt()
          .transition()
          .duration(350)
          .ease(d3.easeCubicOut)
          .attr("transform", `translate(${tx},${ty})`)
          .attr("fill-opacity", 0.95);

        catIcons.filter((node: PartitionNode) => descendantIds.has(node.id))
          .interrupt()
          .transition()
          .duration(350)
          .ease(d3.easeCubicOut)
          .attr("transform", `translate(${tx},${ty})`)
          .attr("opacity", 1);

        leafIcons.filter((node: PartitionNode) => descendantIds.has(node.id))
          .interrupt()
          .transition()
          .duration(350)
          .ease(d3.easeCubicOut)
          .attr("transform", `translate(${tx},${ty})`)
          .attr("opacity", 1);

        const label = d.depth === 1 ? 'REGION' : d.depth === 2 ? 'CATEGORY' : d.depth === 3 ? 'SECTOR' : 'TARGET';
        
        if (d.depth === 4 && d.data.targetId) {
          const ref = referenceFor(d.data.targetId);
          if (ref) {
            const domain = ref.href ? new URL(ref.href).hostname : '';
            const faviconUrl = domain ? `https://www.google.com/s2/favicons?domain=${domain}&sz=128` : null;

            tooltip
              .style("opacity", 1)
              .style("width", "620px")
              .html(`
                <div class="flex flex-col bg-slate-900 overflow-hidden rounded-xl border border-white/10 shadow-2xl">
                  <div class="flex items-start justify-between gap-3 p-4 border-b border-white/10 bg-white/5">
                    <div class="flex items-center gap-3 min-w-0 flex-1">
                      ${faviconUrl ? `<img src="${faviconUrl}" class="w-10 h-10 rounded-lg shadow-inner bg-white/10 p-1" />` : ''}
                      <div class="min-w-0 flex-1">
                        <div class="text-[11px] font-bold uppercase tracking-[0.2em] text-primary/80 mb-0.5">TARGET PROFILE</div>
                        <div class="text-base font-bold leading-tight text-white uppercase tracking-tight truncate">${ref.title}</div>
                      </div>
                    </div>
                  </div>
                <div class="flex gap-4 p-4">
                  <div class="flex-1 space-y-5">
                      ${ref.note ? `
                        <div class="text-xs text-white/80 bg-white/5 p-3 rounded-lg border border-white/5 leading-relaxed">
                          ${ref.note}
                        </div>
                      ` : ''}
                      ${ref.metadata && Object.keys(ref.metadata).length > 0 ? `
                        <div class="space-y-2">
                          <span class="text-[10px] font-bold uppercase tracking-[0.2em] text-white/40 block">QUALIFICATION METADATA</span>
                          <div class="grid grid-cols-2 gap-2">
                            ${Object.entries(ref.metadata as Record<string, string>).map(([key, value]) => `
                              <div class="flex flex-col gap-0.5 rounded-lg border border-white/10 bg-white/5 p-3">
                                <span class="text-[10px] font-bold uppercase tracking-[0.18em] text-white/40">${key}</span>
                                <span class="text-[11px] font-medium leading-tight text-white/90">${value}</span>
                              </div>
                            `).join('')}
                          </div>
                        </div>
                      ` : ''}
                      ${ref.painPoints ? `
                        <div class="space-y-3">
                          <span class="text-[10px] font-bold uppercase tracking-[0.2em] text-white/40 block">CRITICAL FRICTION</span>
                          <div class="flex flex-wrap gap-2">
                            ${ref.painPoints.filter(Boolean).map((p: string) => `<span class="px-2.5 py-1 rounded-md bg-red-500/10 text-red-400 border border-red-500/20 text-[10px] font-bold uppercase">${p}</span>`).join('')}
                          </div>
                        </div>
                      ` : ''}
                      ${ref.sellingStrategy ? `
                        <div class="space-y-3">
                          <span class="text-[10px] font-bold uppercase tracking-[0.2em] text-primary/40 block">EXECUTION PLAYBOOK</span>
                          <div class="rounded-lg bg-primary/10 p-3 border border-primary/20 text-xs text-primary/90 italic leading-relaxed">
                            ${ref.sellingStrategy}
                          </div>
                        </div>
                      ` : ''}
                    </div>
                    ${ref.photo ? `
                    <div class="w-48 shrink-0 h-48 overflow-hidden rounded-lg border border-white/10 shadow-lg">
                      <img src="${ref.photo.src}" class="h-full w-full object-cover grayscale-[0.3] hover:grayscale-0 transition-all duration-500" />
                    </div>
                  ` : ''}
                  </div>
                </div>
              `);
            return;
          }
        }

        tooltip
          .style("opacity", 1)
          .style("width", "auto")
          .html(`
            <div class="space-y-1 min-w-[140px]">
              <div class="text-[11px] font-bold uppercase tracking-widest text-primary/80">${label}</div>
              <div class="text-sm font-bold text-white uppercase">${d.data.name}</div>
              ${d.children ? `<div class="text-[11px] text-muted-foreground uppercase font-medium">Nodes: ${d.descendants().length - 1}</div>` : ''}
              ${d.data.sectionId ? `<div class="text-[11px] text-primary/60 uppercase font-bold mt-1">Click to Navigate</div>` : ''}
            </div>
          `);
      })
      .on("mousemove", function() {
        const tooltipNode = tooltip.node() as HTMLElement;
        const tooltipWidth = tooltipNode.offsetWidth;
        const tooltipHeight = tooltipNode.offsetHeight;

        const x = Math.max(24, Math.floor((window.innerWidth - tooltipWidth) / 2));
        const y = Math.max(24, Math.floor((window.innerHeight - tooltipHeight) / 2));

        tooltip
          .style("left", x + "px")
          .style("top", y + "px");
      })
      .on("click", function(_event: MouseEvent, d: PartitionNode) {
        if (d.depth === 4 && d.data.targetId) {
          const ref = referenceFor(d.data.targetId);
          if (ref?.href) {
            window.open(ref.href, "_blank", "noopener,noreferrer");
          }
        } else if (d.data.sectionId) {
          const element = document.getElementById(d.data.sectionId);
          if (element) {
            element.scrollIntoView({ behavior: "smooth" });
          }
        }
      })
      .on("mouseleave", function(_event: MouseEvent, d: PartitionNode) {
        const descendants = d.descendants();
        const descendantIds = new Set(descendants.map((desc: PartitionNode) => desc.id));

        visualPaths.filter((node: PartitionNode) => descendantIds.has(node.id))
          .interrupt()
          .transition()
          .duration(250)
          .ease(d3.easeCubicIn)
          .attr("transform", "translate(0,0)")
          .attr("fill-opacity", (node: PartitionNode) => node.depth === 1 ? 0.9 : node.depth === 3 ? 0.6 : 0.4);

        catIcons.filter((node: PartitionNode) => descendantIds.has(node.id))
          .interrupt()
          .transition()
          .duration(250)
          .ease(d3.easeCubicIn)
          .attr("transform", "translate(0,0)")
          .attr("opacity", 0.8);

        leafIcons.filter((node: PartitionNode) => descendantIds.has(node.id))
          .interrupt()
          .transition()
          .duration(250)
          .ease(d3.easeCubicIn)
          .attr("transform", "translate(0,0)")
          .attr("opacity", 0.95);

        tooltip.style("opacity", 0);
      });

  }, [data, width, height]);

  return (
    <div ref={hostRef} className="w-full h-full relative overflow-visible">
      <svg ref={svgRef} width={width} height={height} className="overflow-visible" />
      <div 
        ref={tooltipRef} 
        className="fixed pointer-events-none opacity-0 bg-transparent z-[9999] transition-opacity duration-200"
        style={{ transform: 'translate3d(0,0,0)' }}
      />
    </div>
  );
}
