import type { Prisma } from "@/generated/prisma/client";
import type {
  BosTemplateForm,
  BosTemplateListItem,
  BosTemplatePayload,
  BosTemplateWithDetails,
} from "@/modules/bos-template/types";

export class BosTemplateRuleError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BosTemplateRuleError";
  }
}

type BosTemplateCodeClient = Pick<Prisma.TransactionClient, "bosTemplate">;

export async function generateBosTemplateCode(tx: BosTemplateCodeClient): Promise<string> {
  const prefix = "BOS-";

  const lastTemplate = await tx.bosTemplate.findFirst({
    where: { code: { startsWith: prefix } },
    orderBy: { code: "desc" },
    select: { code: true },
  });

  let nextSequence = 1;

  if (lastTemplate) {
    const lastNumber = parseInt(lastTemplate.code.replace(prefix, ""), 10);

    if (!isNaN(lastNumber)) nextSequence = lastNumber + 1;
  }

  return `${prefix}${String(nextSequence).padStart(4, "0")}`;
}

export function toBosTemplateListItem(payload: BosTemplatePayload): BosTemplateListItem | null {
  const latestVersion = payload.versions[0];

  if (!latestVersion) return null;

  return {
    id: payload.id,
    code: payload.code,
    versionId: latestVersion.id,
    title: latestVersion.title,
    description: latestVersion.description,
    active: latestVersion.active,
    updatedAt: latestVersion.updatedAt,
    updatedBy: latestVersion.updatedBy,
    updater: latestVersion.updater,
    items: [...latestVersion.items].sort((a, b) => a.order - b.order),
    evaluationsCount: payload._count.evaluations,
  };
}

export function toBosTemplateWithDetails(
  payload: BosTemplatePayload,
): BosTemplateWithDetails | null {
  return toBosTemplateListItem(payload);
}

export function hasBosTemplateChanges(
  latestVersion: {
    title: string;
    description: string | null;
    items: { order: number; criticalBehavior: string }[];
  },
  input: BosTemplateForm,
): boolean {
  const normalizedDescription = input.description?.trim() || null;
  const currentDescription = latestVersion.description?.trim() || null;

  if (latestVersion.title !== input.title.trim()) return true;

  if (currentDescription !== normalizedDescription) return true;

  const currentItems = [...latestVersion.items]
    .sort((a, b) => a.order - b.order)
    .map((item) => item.criticalBehavior);
  const nextItems = input.items.map((item) => item.trim());

  if (currentItems.length !== nextItems.length) return true;

  return currentItems.some((behavior, index) => behavior !== nextItems[index]);
}
