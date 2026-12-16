import { IconFile } from "@tabler/icons-react";

import { AttachmentsTable } from "@/components/attachments-table";
import { IconStack } from "@/components/reui/icon-stack";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import type { File as FileRecord } from "@/modules/file/types";

type QuickObservationAttachmentsProps = React.ComponentProps<typeof Card> & {
  attachments: FileRecord[];
};

export function QuickObservationAttachments({
  attachments,
  ...props
}: QuickObservationAttachmentsProps) {
  return (
    <Card {...props}>
      <CardHeader>
        <CardTitle>Archivos adjuntos</CardTitle>
      </CardHeader>

      <CardContent>
        {attachments.length === 0 ? (
          <Empty className="border">
            <EmptyHeader>
              <IconStack>
                <IconFile />
              </IconStack>
              <EmptyTitle>Sin archivos adjuntos</EmptyTitle>
              <EmptyDescription>
                Esta observación rápida no tiene archivos adjuntos registrados.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <AttachmentsTable existingFiles={attachments} />
        )}
      </CardContent>
    </Card>
  );
}
