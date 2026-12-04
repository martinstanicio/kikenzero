import { IconClipboardCheck } from "@tabler/icons-react";
import Link from "next/link";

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
import { calculateBosAverageScore } from "@/modules/bos-evaluation/presentation";

export type BosEvaluationItemData = {
  id: number;
  bosTemplateCode?: string;
  bosTemplate?: { code: string };
  bosTemplateTitle?: string;
  bosTemplateVersion?: { title: string };
  evaluationDate: Date | string;
  observed: { name: string };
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
      <ItemMedia variant="icon">
        <IconClipboardCheck />
      </ItemMedia>
      <ItemContent>
        <ItemTitle className="block">
          {title} — {evaluation.observed.name}
        </ItemTitle>
        <ItemDescription className="line-clamp-2">
          {formatDateTime(new Date(evaluation.evaluationDate))} · Promedio {average.toFixed(2)} / 5
        </ItemDescription>
      </ItemContent>
      {showActions && templateCode && (
        <ItemActions>
          {showTooltips ? (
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
          )}
        </ItemActions>
      )}
    </Item>
  );
}
