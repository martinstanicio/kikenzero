import { Badge } from "@/components/ui/badge";
import { Blobatar } from "@/components/ui/blobatar";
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
  showTooltips?: boolean;
};

export function BosEvaluationItem({
  evaluation,
  showTooltips = true,
  ...props
}: BosEvaluationItemProps) {
  const title = evaluation.bosTemplateTitle ?? evaluation.bosTemplateVersion?.title ?? "";
  const average = calculateBosAverageScore(evaluation.responses);
  const blobatar = (
    <Blobatar name={evaluation.observed.email} src={evaluation.observed.image || undefined} />
  );

  return (
    <Item size="xs" variant="outline" {...props}>
      <ItemMedia>
        {showTooltips ? (
          <Tooltip>
            <TooltipTrigger render={<span />}>{blobatar}</TooltipTrigger>
            <TooltipContent>{evaluation.observed.name}</TooltipContent>
          </Tooltip>
        ) : (
          blobatar
        )}
      </ItemMedia>
      <ItemContent>
        <ItemTitle className="line-clamp-1 text-ellipsis">{title}</ItemTitle>
        <ItemDescription>{formatDateTime(new Date(evaluation.evaluationDate))}</ItemDescription>
      </ItemContent>
      <ItemActions>
        <Badge variant={getBosScoreBadgeVariant(average)}>{average.toFixed(2)} / 5</Badge>
      </ItemActions>
    </Item>
  );
}
