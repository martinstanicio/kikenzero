"use client";

import {
  IconDownload,
  IconFile,
  IconFileSpreadsheet,
  IconFileText,
  IconFileZip,
  IconHeadphones,
  IconPhoto,
  IconTrash,
  IconVideo,
} from "@tabler/icons-react";

import { Badge } from "@/components/reui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { File as FileRecord } from "@/modules/file/types";

export type IncidentAttachmentsTableProps = {
  existingFiles: FileRecord[];
  pendingFiles?: globalThis.File[];
  onRemoveExistingFile?: (fileId: number) => void;
  onRemovePendingFile?: (index: number) => void;
  disabled?: boolean;
};

function getFileIcon(mimeType: string | null | undefined) {
  const type = mimeType ?? "";

  if (type.startsWith("image/")) {
    return <IconPhoto className="size-4" />;
  }

  if (type.startsWith("video/")) {
    return <IconVideo className="size-4" />;
  }

  if (type.startsWith("audio/")) {
    return <IconHeadphones className="size-4" />;
  }

  if (type.includes("pdf") || type.includes("word") || type.includes("doc")) {
    return <IconFileText className="size-4" />;
  }

  if (type.includes("excel") || type.includes("sheet")) {
    return <IconFileSpreadsheet className="size-4" />;
  }

  if (type.includes("zip") || type.includes("rar")) {
    return <IconFileZip className="size-4" />;
  }

  return <IconFile className="size-4" />;
}

function downloadPendingFile(file: globalThis.File) {
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = file.name;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function IncidentAttachmentsTable({
  existingFiles,
  pendingFiles = [],
  onRemoveExistingFile,
  onRemovePendingFile,
  disabled = false,
}: IncidentAttachmentsTableProps) {
  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-xs">Nombre</TableHead>
            <TableHead className="text-right text-xs">
              <span className="sr-only">Acciones</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {existingFiles.map((file) => (
            <TableRow key={`existing-${file.id}`}>
              <TableCell>
                <div className="flex items-center gap-2">
                  <span className="flex size-8 shrink-0 items-center justify-center text-muted-foreground">
                    {getFileIcon(file.mimeType)}
                  </span>
                  <span className="truncate text-sm font-medium">{file.name}</span>
                  <Badge variant="success-outline">Guardado</Badge>
                </div>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-1">
                  <Tooltip>
                    <TooltipTrigger
                      render={
                        <Button
                          aria-label={`Descargar ${file.name}`}
                          nativeButton={false}
                          render={<a download={file.name} href={`/api/archivos/${file.id}`} />}
                          size="icon-sm"
                          variant="ghost"
                        >
                          <IconDownload className="size-3.5" />
                        </Button>
                      }
                    />
                    <TooltipContent>Descargar</TooltipContent>
                  </Tooltip>
                  {onRemoveExistingFile && (
                    <Tooltip>
                      <TooltipTrigger
                        render={
                          <Button
                            aria-label={`Eliminar ${file.name}`}
                            disabled={disabled}
                            onClick={() => onRemoveExistingFile(file.id)}
                            size="icon-sm"
                            type="button"
                            variant="ghost"
                          >
                            <IconTrash className="size-3.5" />
                          </Button>
                        }
                      />
                      <TooltipContent>Eliminar</TooltipContent>
                    </Tooltip>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}

          {pendingFiles.map((file, index) => (
            <TableRow key={`pending-${file.name}-${file.size}-${index}`}>
              <TableCell>
                <div className="flex items-center gap-2">
                  <span className="flex size-8 shrink-0 items-center justify-center text-muted-foreground">
                    {getFileIcon(file.type)}
                  </span>
                  <span className="truncate text-sm font-medium">{file.name}</span>
                  <Badge variant="warning-light">Pendiente</Badge>
                </div>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-1">
                  <Tooltip>
                    <TooltipTrigger
                      render={
                        <Button
                          aria-label={`Descargar ${file.name}`}
                          onClick={() => downloadPendingFile(file)}
                          size="icon-sm"
                          type="button"
                          variant="ghost"
                        >
                          <IconDownload className="size-3.5" />
                        </Button>
                      }
                    />
                    <TooltipContent>Descargar</TooltipContent>
                  </Tooltip>
                  {onRemovePendingFile && (
                    <Tooltip>
                      <TooltipTrigger
                        render={
                          <Button
                            aria-label={`Eliminar ${file.name}`}
                            disabled={disabled}
                            onClick={() => onRemovePendingFile(index)}
                            size="icon-sm"
                            type="button"
                            variant="ghost"
                          >
                            <IconTrash className="size-3.5" />
                          </Button>
                        }
                      />
                      <TooltipContent>Eliminar</TooltipContent>
                    </Tooltip>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
