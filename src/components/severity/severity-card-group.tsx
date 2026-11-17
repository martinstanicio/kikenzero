import { cn } from "cn";

import { SeverityCard } from "@/components/severity/severity-card";
import { SeverityWithLatestIncident } from "@/modules/severity/types";

export type SeverityCardGroupProps = React.ComponentProps<"div"> & {
  severities: SeverityWithLatestIncident[];
};

export async function SeverityCardGroup({
  severities,
  className,
  ...props
}: SeverityCardGroupProps) {
  if (severities.length === 0) return null;

  return (
    <div
      className={cn("grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4", className)}
      {...props}
    >
      {severities.map((severity) => (
        <SeverityCard key={severity.id} severity={severity} />
      ))}
    </div>
  );
}
