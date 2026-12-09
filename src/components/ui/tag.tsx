import { Icon } from "@iconify/react";
import { cn } from "@/lib/utils";
import type { DocTag, DocTagColor } from "@/lib/records/tag-records";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";

type TagProps = {
  tag: DocTag;
  className?: string;
  compact?: boolean;
  iconOnly?: boolean;
  borderless?: boolean;
};

type Tone = "neutral" | "good" | "warn" | "bad" | "info";

/** Tags carry meaning, not decoration: the many hues of the old palette collapse into the system's status tones. */
const TONE_OF: Partial<Record<DocTagColor, Tone>> = {
  red: "bad",
  rose: "bad",
  orange: "warn",
  "orange-dark": "warn",
  amber: "warn",
  "yellow-dark": "warn",
  green: "good",
  lime: "good",
  emerald: "good",
  "emerald-dark": "good",
  teal: "good",
  sky: "info",
  "sky-dark": "info",
  cyan: "info",
  "cyan-dark": "info",
  blue: "info",
  "blue-bright": "info",
  indigo: "info",
  "indigo-dark": "info",
  violet: "info",
  fuchsia: "info",
};

const TONE_CLASSES: Record<Tone, { solid: string; ghost: string; panel: string }> = {
  neutral: { solid: "border-border bg-secondary text-muted-foreground hover:bg-accent", ghost: "text-muted-foreground hover:bg-accent", panel: "border-border bg-card text-foreground" },
  good: { solid: "border-good/35 bg-good/10 text-good hover:bg-good/20", ghost: "text-good hover:bg-good/10", panel: "border-good/35 bg-card text-foreground" },
  warn: { solid: "border-warn/35 bg-warn/10 text-warn hover:bg-warn/20", ghost: "text-warn hover:bg-warn/10", panel: "border-warn/35 bg-card text-foreground" },
  bad: { solid: "border-bad/35 bg-bad/10 text-bad hover:bg-bad/20", ghost: "text-bad hover:bg-bad/10", panel: "border-bad/35 bg-card text-foreground" },
  info: { solid: "border-info/35 bg-info/10 text-info hover:bg-info/20", ghost: "text-info hover:bg-info/10", panel: "border-info/35 bg-card text-foreground" },
};

export function Tag({
  tag,
  className,
  compact = false,
  iconOnly = false,
  borderless = false,
}: TagProps) {
  const isCompact = compact || iconOnly;
  const palette = TONE_CLASSES[TONE_OF[tag.color] ?? "neutral"];

  return (
    <HoverCard openDelay={120} closeDelay={90}>
      <HoverCardTrigger asChild>
        <button
          type="button"
          aria-label={`${tag.label}: ${tag.description}`}
          className={cn(
            "inline-flex items-center rounded-full font-medium leading-none transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
            iconOnly
              ? compact
                ? "h-5 w-5 justify-center text-[10px]"
                : "h-6 w-6 justify-center text-[11px]"
              : isCompact
              ? "h-5 gap-1 px-2 py-0.5 text-[10px]"
              : "h-6 gap-1.5 px-2 py-0.5 text-[11px]",
            borderless
              ? `border-0 bg-transparent hover:-translate-y-px ${palette.ghost}`
              : `border hover:-translate-y-px ${palette.solid}`,
            className
          )}
        >
          <Icon icon={tag.icon} className={isCompact ? "h-3 w-3" : "h-3.5 w-3.5"} />
          {!iconOnly ? <span>{tag.label}</span> : null}
        </button>
      </HoverCardTrigger>
      <HoverCardContent
        align="center"
        side="top"
        className={cn(
          "max-w-xs rounded-2xl border px-3 py-2 text-xs leading-relaxed shadow-xl",
          palette.panel
        )}
      >
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 font-semibold">
            <Icon icon={tag.icon} className="h-3.5 w-3.5" />
            <span>{tag.label}</span>
          </div>
          <p className="text-[11px] leading-relaxed text-foreground/80">
            {tag.description}
          </p>
        </div>
      </HoverCardContent>
    </HoverCard>
  );
}

export default Tag;
