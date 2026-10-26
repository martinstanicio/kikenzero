export function formatDate(date: Date): string {
  return date.toLocaleDateString("es-ES", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "America/Buenos_Aires",
  });
}

export function getInitials(displayName: string): string {
  if (!displayName) return "?";

  const words = displayName.trim().split(/\s+/);

  const initials =
    words.length === 1 ? words[0].slice(0, 2) : words[0][0] + words[words.length - 1][0];

  return initials.toUpperCase();
}
