import { prisma } from "@/lib/prisma";

export async function generateCode(): Promise<string> {
  const currentYear = new Date().getFullYear();
  const prefix = `OBS-${currentYear}-`;

  const lastObservation = await prisma.quickObservation.findFirst({
    where: { code: { startsWith: prefix } },
    orderBy: { code: "desc" },
    select: { code: true },
  });

  let nextSequence = 1;

  if (lastObservation) {
    const lastNumberStr = lastObservation.code.replace(prefix, "");
    const lastNumber = parseInt(lastNumberStr, 10);

    if (!isNaN(lastNumber)) nextSequence = lastNumber + 1;
  }

  const paddedSequence = String(nextSequence).padStart(4, "0");

  return `${prefix}${paddedSequence}`;
}
