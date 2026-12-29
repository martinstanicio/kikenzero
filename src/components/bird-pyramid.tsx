import { cn } from "cn";

import {
  type IncidentWithSeverity,
  SEVERITY_COLORS,
  type Severity,
  type SeverityColor,
} from "@/modules/incident/types";
import type { QuickObservation } from "@/modules/quick-observation/types";

export type BirdPyramidProps = React.ComponentProps<"div"> & {
  incidents: IncidentWithSeverity[];
  quickObservations: QuickObservation[];
  severities?: Severity[];
};

const COLOR_STYLES: Record<SeverityColor, string> = {
  catastrophic: "bg-catastrophic text-catastrophic-foreground",
  critical: "bg-critical text-critical-foreground",
  moderate: "bg-moderate text-moderate-foreground",
  warning: "bg-warning text-warning-foreground",
  info: "bg-info text-info-foreground",
};

const UNCLASSIFIED_STYLE = "bg-foreground text-background";

function getNormalizedColor(rawColor: string | null | undefined): SeverityColor | null {
  const normalized = typeof rawColor === "string" ? rawColor.toLowerCase().trim() : "";

  return (SEVERITY_COLORS as readonly string[]).includes(normalized)
    ? (normalized as SeverityColor)
    : null;
}

function getColorOrder(color: SeverityColor | null): number {
  return color ? SEVERITY_COLORS.indexOf(color) : -1;
}

export function BirdPyramid({
  className,
  incidents,
  quickObservations,
  severities = [],
  ...props
}: BirdPyramidProps) {
  const severityLevels = new Map<
    number,
    { severity: Severity; color: SeverityColor | null; count: number }
  >();

  for (const severity of severities) {
    severityLevels.set(severity.id, {
      severity,
      color: getNormalizedColor(severity.color),
      count: 0,
    });
  }

  let unclassifiedCount = 0;

  for (const incident of incidents) {
    const severity = incident.severity;

    if (!severity) {
      unclassifiedCount++;
      continue;
    }

    const existing = severityLevels.get(severity.id);

    if (existing) {
      existing.count++;
    } else {
      severityLevels.set(severity.id, {
        severity,
        color: getNormalizedColor(severity.color),
        count: 1,
      });
    }
  }

  const orderedSeverityLevels = Array.from(severityLevels.values()).sort(
    (a, b) => getColorOrder(a.color) - getColorOrder(b.color),
  );

  const activeLevels = [];

  if (unclassifiedCount > 0) {
    activeLevels.push({
      key: "unclassified",
      label: "No clasificado",
      className: UNCLASSIFIED_STYLE,
      count: unclassifiedCount,
    });
  }

  for (const entry of orderedSeverityLevels) {
    activeLevels.push({
      key: `severity-${entry.severity.id}`,
      label: entry.severity.name,
      className: entry.color ? COLOR_STYLES[entry.color] : UNCLASSIFIED_STYLE,
      count: entry.count,
    });
  }

  activeLevels.push({
    key: "quick-observations",
    label: "Observaciones rápidas",
    className: COLOR_STYLES.info,
    count: quickObservations?.length ?? 0,
  });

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
              hasEvents ? level.className : "bg-card text-foreground",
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
