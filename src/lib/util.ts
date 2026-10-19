export function formatDate(date: Date): string {
  return date.toLocaleDateString("es-ES", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "America/Buenos_Aires",
  });
}

export function getInitials(name: string): string {
  if (!name) return "?";

  const words = name.trim().split(/\s+/);

  const initials =
    words.length === 1
      ? words[0].slice(0, 2)
      : words[0][0] + words[words.length - 1][0];

  return initials.toUpperCase();
}
