import { Icon } from "@iconify/react";
import { Badge } from "@chris/ui";
import type { DocTag, DocTagColor } from "@/lib/records/tag-records";

type TagProps = {
  tag: DocTag;
  className?: string;
  compact?: boolean;
  iconOnly?: boolean;
  borderless?: boolean;
};

/** Doc tags keep their own hues: each name resolves to a Tailwind palette colour. */
const COLOR: Record<DocTagColor, string> = {
  red: "var(--color-red-500)",
  sky: "var(--color-sky-500)",
  violet: "var(--color-violet-500)",
  fuchsia: "var(--color-fuchsia-500)",
  teal: "var(--color-teal-600)",
  indigo: "var(--color-indigo-500)",
  cyan: "var(--color-cyan-600)",
  green: "var(--color-green-600)",
  lime: "var(--color-lime-600)",
  orange: "var(--color-orange-600)",
  rose: "var(--color-rose-600)",
  emerald: "var(--color-emerald-600)",
  amber: "var(--color-amber-600)",
  blue: "var(--color-blue-600)",
  slate: "var(--color-slate-500)",
  "cyan-dark": "var(--color-cyan-700)",
  "emerald-dark": "var(--color-emerald-700)",
  "orange-dark": "var(--color-orange-700)",
  "indigo-dark": "var(--color-indigo-700)",
  "blue-bright": "var(--color-blue-500)",
  "sky-dark": "var(--color-sky-700)",
  "yellow-dark": "var(--color-yellow-600)",
  "slate-mid": "var(--color-slate-500)",
};

export function Tag({ tag, className, compact, iconOnly, borderless }: TagProps) {
  const small = compact || iconOnly;
  return (
    <Badge
      color={COLOR[tag.color] ?? COLOR.slate}
      media={<Icon icon={tag.icon} className={small ? "size-3" : "size-3.5"} />}
      description={tag.description}
      size={compact ? "sm" : "md"}
      variant={borderless ? "soft" : "outline"}
      iconOnly={iconOnly}
      className={className}
    >
      {tag.label}
    </Badge>
  );
}

export default Tag;
