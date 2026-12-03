export const LATEST_VERSION_ORDER_BY = [{ updatedAt: "desc" as const }, { id: "desc" as const }];

export const LATEST_VERSION_INCLUDE = {
  versions: {
    orderBy: LATEST_VERSION_ORDER_BY,
    take: 1,
  },
};

export function getInitials(name: string): string {
  if (!name) return "?";

  const words = name.trim().split(/\s+/);

  const initials =
    words.length === 1 ? words[0].slice(0, 2) : words[0][0] + words[words.length - 1][0];

  return initials.toUpperCase();
}
