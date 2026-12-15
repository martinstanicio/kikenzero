"use client";

import { IconAlertCircle, IconUpload } from "@tabler/icons-react";
import { cn } from "cn";
import { useEffect, useState } from "react";

import { IncidentAttachmentsTable } from "@/components/incident/incident-attachments-table";
import { Alert, AlertDescription, AlertTitle } from "@/components/reui/alert";
import { formatBytes, useFileUpload } from "@/hooks/use-file-upload";
import { MAX_FILE_SIZE_BYTES } from "@/modules/file/constants";
import type { File as FileRecord } from "@/modules/file/types";

export type IncidentFileUploadProps = {
  existingFiles: FileRecord[];
  pendingFiles: globalThis.File[];
  onAddFiles: (files: globalThis.File[]) => void;
  onRemoveExistingFile: (fileId: number) => void;
  onRemovePendingFile: (index: number) => void;
  disabled?: boolean;
};

/**
 * Drag-and-drop and file-picker attachment manager for incidents.
 * Queues new files in parent state for deferred upload on form submission.
 */
export function IncidentFileUpload({
  existingFiles,
  pendingFiles,
  onAddFiles,
  onRemoveExistingFile,
  onRemovePendingFile,
  disabled = false,
}: IncidentFileUploadProps) {
  const [emptyFileErrors, setEmptyFileErrors] = useState<string[]>([]);

  const [
    { files: internalFiles, isDragging, errors },
    {
      clearFilesPreserveErrors,
      handleDragEnter,
      handleDragLeave,
      handleDragOver,
      handleDrop,
      openFileDialog,
      getInputProps,
    },
  ] = useFileUpload({
    maxSize: MAX_FILE_SIZE_BYTES,
    multiple: true,
    onFilesAdded: (addedFiles) => {
      const files = addedFiles
        .map((item) => item.file)
        .filter((file): file is globalThis.File => file instanceof File);

      const validFiles = files.filter((file) => file.size > 0);
      const emptyErrors = files
        .filter((file) => file.size === 0)
        .map((file) => `El archivo "${file.name}" está vacío (0 bytes).`);

      setEmptyFileErrors(emptyErrors);

      if (validFiles.length > 0) {
        onAddFiles(validFiles);
      }
    },
    onError: () => {
      setEmptyFileErrors([]);
    },
  });

  const allErrors = [...errors, ...emptyFileErrors];

  useEffect(() => {
    if (internalFiles.length > 0) {
      clearFilesPreserveErrors();
    }
  }, [internalFiles, clearFilesPreserveErrors]);

  const totalCount = existingFiles.length + pendingFiles.length;

  return (
    <div className="flex w-full flex-col gap-4">
      <div
        className={cn(
          "relative rounded-lg border border-dashed p-6 text-center transition-colors",
          isDragging && !disabled
            ? "border-primary bg-primary/5"
            : "border-muted-foreground/25 hover:border-muted-foreground/50",
          disabled && "pointer-events-none opacity-50",
        )}
        onDragEnter={disabled ? undefined : handleDragEnter}
        onDragLeave={disabled ? undefined : handleDragLeave}
        onDragOver={disabled ? undefined : handleDragOver}
        onDrop={disabled ? undefined : handleDrop}
      >
        <input {...getInputProps({ disabled })} className="sr-only" />

        <div className="flex flex-col items-center gap-4">
          <div
            className={cn(
              "flex size-12 items-center justify-center rounded-full bg-muted transition-colors",
              isDragging && !disabled ? "bg-primary/10" : "",
            )}
          >
            <IconUpload className="size-5 text-muted-foreground" />
          </div>

          <div className="flex flex-col gap-1">
            <p className="text-sm font-medium">
              Arrastra archivos aquí o{" "}
              <button
                className="cursor-pointer text-primary underline-offset-4 hover:underline disabled:cursor-not-allowed"
                disabled={disabled}
                onClick={openFileDialog}
                type="button"
              >
                selecciona archivos
              </button>
            </p>
            <p className="text-xs text-muted-foreground">
              Tamaño máximo por archivo: {formatBytes(MAX_FILE_SIZE_BYTES)}
            </p>
          </div>
        </div>
      </div>

      {allErrors.length > 0 && (
        <Alert variant="destructive">
          <IconAlertCircle />
          <AlertTitle>Error al seleccionar archivos</AlertTitle>
          <AlertDescription>
            {allErrors.map((error, index) => (
              <p key={index}>{error}</p>
            ))}
          </AlertDescription>
        </Alert>
      )}

      {totalCount > 0 && (
        <IncidentAttachmentsTable
          disabled={disabled}
          existingFiles={existingFiles}
          onRemoveExistingFile={onRemoveExistingFile}
          onRemovePendingFile={onRemovePendingFile}
          pendingFiles={pendingFiles}
        />
      )}
    </div>
  );
}
