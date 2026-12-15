import { IconFile } from "@tabler/icons-react";

import { IncidentAttachmentsTable } from "@/components/incident/incident-attachments-table";
import { IconStack } from "@/components/reui/icon-stack";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import type { File as FileRecord } from "@/modules/file/types";

type IncidentAttachmentsProps = React.ComponentProps<typeof Card> & {
  attachments: FileRecord[];
};

export function IncidentAttachments({ attachments, ...props }: IncidentAttachmentsProps) {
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
                Este incidente no tiene archivos adjuntos registrados.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <IncidentAttachmentsTable existingFiles={attachments} />
        )}
      </CardContent>
    </Card>
  );
}
