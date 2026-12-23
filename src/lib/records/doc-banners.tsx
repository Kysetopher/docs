import type { ReactNode } from "react";
import { Splash } from "@chris/ui/splash";

type DocBannerConfig = {
  splash: string; // an id from @chris/ui/splash
  color: string;
};

const DOC_BANNERS: Record<string, DocBannerConfig> = {
  "canonical-definition": { splash: "nebula", color: "#5dd6ff" },
  "geo-optimization": { splash: "bathymetry", color: "#38bdf8" },
  frameworks: { splash: "waveform-silk", color: "#8b5cf6" },
  "research-and-benchmarking": { splash: "cube-moire-texture", color: "#22c55e" },
  "tooling-and-glossary": { splash: "tessellate", color: "#f59e0b" },
  "business-plan": { splash: "atlas-drift", color: "#e11d48" },
  "hosting-control-plane": { splash: "mercury", color: "#06b6d4" },
  "concept-system": { splash: "floatstar", color: "#a855f7" },
  "market-analysis": { splash: "strata", color: "#fb7185" },
  "market-research": { splash: "halftone", color: "#14b8a6" },
  "scenes-and-examples": { splash: "vertical-lappet-tornado", color: "#f97316" },
  "products-services": { splash: "posturize", color: "#8b5cf6" },
  "upskill-services": { splash: "iridescence", color: "#10b981" },
  "target-sectors": { splash: "mercury", color: "#0ea5e9" },
  "research-on-ai-psychosis": { splash: "undertow", color: "#60a5fa" },
  "current-programs-and-figures-in-ai-psychosis": { splash: "bathymetry", color: "#d946ef" },
  "cases-of-ai-psychosis": { splash: "lacroix", color: "#84cc16" },
  "petitioning-for-medical-recognition": { splash: "mercury", color: "#f43f5e" },
  "stages-of-ai-psychosis": { splash: "lacroix", color: "#3b82f6" },
  "sales-playbook": { splash: "lappet-jellyfish", color: "#f59e0b" },
  "target-Sectors": { splash: "iridescence", color: "#a3e635" },
  "scraping-methods": { splash: "tessellate", color: "#22c55e" },
  overview: { splash: "tessellate", color: "#f59e0b" },
  "core-principles": { splash: "lappet-jellyfish", color: "#22c55e" },
  "request-lifecycle": { splash: "mercury", color: "#e11d48" },
  components: { splash: "bathymetry", color: "#8b5cf6" },
  "related-concepts": { splash: "undertow", color: "#14b8a6" },
  "models-catalog": { splash: "hex-moire-grid", color: "#a855f7" },
  "linux-installation": { splash: "waveform-silk", color: "#10b981" },
  "hardware-optimization": { splash: "cube-moire-texture", color: "#f59e0b" },
  "remote-access-integration": { splash: "floatstar", color: "#06b6d4" },
  "wm-current-state": { splash: "waveform-silk", color: "#f472b6" },
  "wm-discoverability-playbook": { splash: "bathymetry", color: "#f59e0b" },
  "wm-release-platforms": { splash: "atlas-drift", color: "#22c55e" },
  "wm-release-checklist": { splash: "mercury", color: "#a855f7" },
  "vp-pipeline": { splash: "strata", color: "#f59e0b" },
  "vp-3d-stage": { splash: "cube-moire-texture", color: "#d97706" },
  "vp-character": { splash: "lappet-jellyfish", color: "#f472b6" },
  "vp-painting": { splash: "mercury", color: "#a855f7" },
  "vp-effects": { splash: "nebula", color: "#22c55e" },
  "vp-lip-sync": { splash: "waveform-silk", color: "#38bdf8" },
  "vp-song": { splash: "bathymetry", color: "#0ea5e9" },
  "vp-motion": { splash: "undertow", color: "#eab308" },
  "vp-staging": { splash: "tessellate", color: "#ef4444" },
};

export function getDocBanner(docId: string | undefined): ReactNode {
  if (!docId) return null;

  const banner = DOC_BANNERS[docId];
  if (!banner) return null;

  return <Splash name={banner.splash} color={banner.color} />;
}

