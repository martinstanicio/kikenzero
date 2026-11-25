import type { YokotenRankVersion } from "@/generated/prisma/client";
import type { YokotenRank } from "@/modules/yokoten-rank/types";

export function toYokotenRank(id: number, version: YokotenRankVersion): YokotenRank {
  return {
    id,
    name: version.name,
  };
}

export function hasYokotenRankChanges(
  current: YokotenRankVersion,
  next: Partial<YokotenRankVersion>,
): boolean {
  return current.name !== next.name;
}
