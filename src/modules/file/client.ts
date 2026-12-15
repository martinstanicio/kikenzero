export function appendUniquePendingFiles(
  current: globalThis.File[],
  incoming: globalThis.File[],
): globalThis.File[] {
  const existingKeys = new Set(current.map((file) => `${file.name}:${file.size}`));
  const uniqueIncoming: globalThis.File[] = [];

  for (const file of incoming) {
    const key = `${file.name}:${file.size}`;
    if (!existingKeys.has(key)) {
      existingKeys.add(key);
      uniqueIncoming.push(file);
    }
  }

  return uniqueIncoming.length > 0 ? [...current, ...uniqueIncoming] : current;
}

export async function uploadPendingFiles(files: globalThis.File[]): Promise<number[]> {
  if (files.length === 0) {
    return [];
  }

  const body = new FormData();
  for (const file of files) {
    body.append("files", file);
  }

  const response = await fetch("/api/archivos", {
    method: "POST",
    body,
  });

  const json = (await response.json().catch(() => null)) as {
    success?: boolean;
    error?: string;
    data?: Array<{ id: number }>;
  } | null;

  if (!response.ok || !json?.success || !Array.isArray(json.data)) {
    throw new Error(json?.error || "Error al subir los archivos adjuntos.");
  }

  return json.data.map((file) => file.id);
}

export async function cleanupUploadedFiles(fileIds: number[]): Promise<void> {
  if (fileIds.length === 0) {
    return;
  }

  await Promise.allSettled(
    fileIds.map((id) =>
      fetch(`/api/archivos/${id}`, {
        method: "DELETE",
      }),
    ),
  );
}
