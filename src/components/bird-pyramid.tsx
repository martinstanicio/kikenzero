import { cn } from "cn";

import type { IncidentWithSeverity } from "@/modules/incident/types";
import type { QuickObservation } from "@/modules/quick-observation/types";

export type BirdPyramidProps = React.ComponentProps<"div"> & {
  incidents: IncidentWithSeverity[];
  quickObservations: QuickObservation[];
};

const LEVELS = [
  {
    key: "catastrophic",
    label: "Catastrófico",
    className: "bg-catastrophic text-catastrophic-foreground",
  },
  {
    key: "critical",
    label: "Crítico",
    className: "bg-critical text-critical-foreground",
  },
  {
    key: "moderate",
    label: "Moderado",
    className: "bg-moderate text-moderate-foreground",
  },
  {
    key: "warning",
    label: "Advertencia",
    className: "bg-warning text-warning-foreground",
  },
  {
    key: "info",
    label: "Observaciones rápidas",
    className: "bg-info text-info-foreground",
  },
] as const;

export function BirdPyramid({
  className,
  incidents,
  quickObservations,
  ...props
}: BirdPyramidProps) {
  const counts: Record<(typeof LEVELS)[number]["key"], number> = {
    catastrophic: 0,
    critical: 0,
    moderate: 0,
    warning: 0,
    info: quickObservations?.length ?? 0,
  };

  let unclassifiedCount = 0;

  for (const incident of incidents) {
    const rawColor = incident.severity?.color;
    const color = typeof rawColor === "string" ? rawColor.toLowerCase().trim() : null;

    if (color && color in counts && color !== "info") {
      counts[color as (typeof LEVELS)[number]["key"]]++;
    } else unclassifiedCount++;
  }

  const activeLevels = [];

  if (unclassifiedCount > 0) {
    activeLevels.push({
      key: "unclassified",
      label: "No clasificado",
      className: "bg-foreground text-background",
      count: unclassifiedCount,
    });
  }

  for (const level of LEVELS) activeLevels.push({ ...level, count: counts[level.key] });

  const gap = 4;
  const topLevelHeight = 96;
  const otherLevelHeight = 56;
  const totalHeight =
    topLevelHeight + (activeLevels.length - 1) * otherLevelHeight + (activeLevels.length - 1) * gap;
  const baseHalfWidth = 48;

  return (
    <div
      className={cn("flex w-full max-w-xl flex-col gap-1", className)}
      role="region"
      aria-label="Pirámide de Bird"
      {...props}
    >
      {activeLevels.map((level, index) => {
        const isTop = index === 0;
        const height = isTop ? topLevelHeight : otherLevelHeight;
        const topY = isTop ? 0 : topLevelHeight + gap + (index - 1) * (otherLevelHeight + gap);
        const bottomY = topY + height;

        const bottomHalfWidth = (bottomY / totalHeight) * baseHalfWidth;
        const bottomLeft = 50 - bottomHalfWidth;
        const bottomRight = 50 + bottomHalfWidth;

        let clipPath = "";
        let polygonPoints = "";

        if (isTop) {
          clipPath = `polygon(50% 0%, ${bottomRight.toFixed(2)}% 100%, ${bottomLeft.toFixed(2)}% 100%)`;
          polygonPoints = `50,0 ${bottomRight.toFixed(2)},100 ${bottomLeft.toFixed(2)},100`;
        } else {
          const topHalfWidth = (topY / totalHeight) * baseHalfWidth;
          const topLeft = 50 - topHalfWidth;
          const topRight = 50 + topHalfWidth;
          clipPath = `polygon(${topLeft.toFixed(2)}% 0%, ${topRight.toFixed(2)}% 0%, ${bottomRight.toFixed(2)}% 100%, ${bottomLeft.toFixed(2)}% 100%)`;
          polygonPoints = `${topLeft.toFixed(2)},0 ${topRight.toFixed(2)},0 ${bottomRight.toFixed(2)},100 ${bottomLeft.toFixed(2)},100`;
        }

        const hasEvents = level.count > 0;

        return (
          <div
            key={level.key}
            title={`${level.label}: ${level.count}`}
            // oxlint-disable-next-line shadcn/no-inline-styles
            style={{ clipPath }}
            className={cn(
              // oxlint-disable-next-line shadcn/no-restyle
              "relative flex items-center justify-center transition-opacity select-none",
              // oxlint-disable-next-line shadcn/no-restyle
              isTop ? "h-24" : "h-14",
              hasEvents ? level.className : "bg-background text-foreground",
            )}
          >
            {!hasEvents && (
              <svg
                aria-hidden="true"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 size-full text-border dark:text-input"
              >
                <polygon
                  points={polygonPoints}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            )}
            <span className="text-base leading-none font-bold">{level.count}</span>
            <span className="absolute bottom-1.5 text-center text-xs leading-none font-medium">
              {level.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
