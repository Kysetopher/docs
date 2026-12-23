import { Splash } from "@chris/ui/splash";

export function getSpaceBanner(spaceId: string | undefined) {
  switch (spaceId) {
    case "ai-discoverability-optimization":
      return <Splash name="hex-moire-grid" color="#38bdf8" />;
    case "ai-video-production":
      return <Splash name="strata" color="#f59e0b" />;
    case "music-discoverability-release":
      return <Splash name="waveform-silk" color="#f472b6" />;
    case "auto-build-pipeline":
      return <Splash name="waveform-silk" color="#8b5cf6" />;
    case "talent-agency":
      return <Splash name="floatstar" color="#f59e0b" />;
    case "ai-support-group":
      return <Splash name="tessellate" color="#22c55e" />;
    case "sales":
      return <Splash name="atlas-drift" color="#e11d48" />;
    case "mining":
      return <Splash name="strata" color="#f97316" />;
    case "harness-engineering":
      return <Splash name="cube-moire-texture" color="#0ea5e9" />;
    case "local-models":
      return <Splash name="tessellate" color="#10b981" />;
    case "next-supabase-template":
      return <Splash name="tessellate" color="#5b6cf0" />;
    case "home":
      return <Splash name="nebula" color="#14b8a6" />;
    default:
      return <Splash name="tessellate" color="#60a5fa" />;
  }
}
