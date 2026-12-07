import { IconClipboardCheck } from "@tabler/icons-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Blobatar } from "@/components/ui/blobatar";
import { Button } from "@/components/ui/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { formatDateTime } from "@/lib/datetime";
import {
  calculateBosAverageScore,
  getBosScoreBadgeVariant,
} from "@/modules/bos-evaluation/presentation";
import type { EmployeeWithDetails } from "@/modules/employee/types";

export type BosEvaluationItemData = {
  id: number;
  bosTemplateCode?: string;
  bosTemplate?: { code: string };
  bosTemplateTitle?: string;
  bosTemplateVersion?: { title: string };
  evaluationDate: Date | string;
  observed: EmployeeWithDetails;
  responses: readonly { frequency: number }[];
};

export type BosEvaluationItemProps = React.ComponentProps<typeof Item> & {
  evaluation: BosEvaluationItemData;
  showActions?: boolean;
  showTooltips?: boolean;
};

export function BosEvaluationItem({
  evaluation,
  showActions = true,
  showTooltips = true,
  ...props
}: BosEvaluationItemProps) {
  const title = evaluation.bosTemplateTitle ?? evaluation.bosTemplateVersion?.title ?? "";
  const templateCode = evaluation.bosTemplateCode ?? evaluation.bosTemplate?.code ?? "";
  const average = calculateBosAverageScore(evaluation.responses);

  return (
    <Item size="xs" variant="outline" {...props}>
      <ItemMedia>
        {showTooltips ? (
          <Tooltip>
            <TooltipTrigger>
              <Blobatar
                name={evaluation.observed.email}
                src={evaluation.observed.image || undefined}
              />
            </TooltipTrigger>
            <TooltipContent>{evaluation.observed.name}</TooltipContent>
          </Tooltip>
        ) : (
          <Blobatar name={evaluation.observed.email} src={evaluation.observed.image || undefined} />
        )}
      </ItemMedia>
      <ItemContent>
        <ItemTitle className="line-clamp-1 text-ellipsis">{title}</ItemTitle>
        <ItemDescription>{formatDateTime(new Date(evaluation.evaluationDate))}</ItemDescription>
      </ItemContent>
      <ItemActions>
        <Badge variant={getBosScoreBadgeVariant(average)}>{average.toFixed(2)} / 5</Badge>
        {showActions &&
          templateCode &&
          (showTooltips ? (
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    aria-label="Ver plantilla BOS"
                    nativeButton={false}
                    render={<Link href={`/bos/${templateCode}`} />}
                    size="icon"
                    variant="outline"
                  >
                    <IconClipboardCheck />
                  </Button>
                }
              />
              <TooltipContent>Ver plantilla BOS</TooltipContent>
            </Tooltip>
          ) : (
            <Button
              aria-label="Ver plantilla BOS"
              nativeButton={false}
              render={<Link href={`/bos/${templateCode}`} />}
              size="icon"
              variant="outline"
            >
              <IconClipboardCheck />
            </Button>
          ))}
      </ItemActions>
    </Item>
  );
}
