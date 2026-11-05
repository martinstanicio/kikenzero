import { ExternalPerson } from "@/components/external-person";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { User } from "@/components/user";
import type { User as UserData } from "@/lib/types";
import { IncidentWithDetails } from "@/modules/incident/types";

type IncidentPeopleProps = React.ComponentProps<typeof Card> & {
  incident: IncidentWithDetails;
};

export function IncidentPeople({ incident, ...props }: IncidentPeopleProps) {
  return (
    <Card {...props}>
      <CardHeader>
        <CardTitle className="text-lg">Personas involucradas</CardTitle>
      </CardHeader>

      <CardContent className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium text-muted-foreground">Gerente responsable</span>
          <User user={incident.manager as unknown as UserData} />
        </div>

        <Separator />

        <div className="flex flex-col gap-3">
          <span className="text-xs font-medium text-muted-foreground">Personas involucradas</span>

          <div className="flex flex-col gap-2">
            {incident.involvedEmployees.map((employee) => (
              <User key={employee.id} user={employee as unknown as UserData} />
            ))}

            {incident.involvedExternalPeople.map((person) => (
              <ExternalPerson key={person.id} person={person} />
            ))}
          </div>
        </div>

        <Separator />

        <div className="flex flex-col gap-3">
          <span className="text-xs font-medium text-muted-foreground">Testigos del incidente</span>

          <div className="flex flex-col gap-2">
            {incident.witnessEmployees.map((employee) => (
              <User key={employee.id} user={employee as unknown as UserData} />
            ))}

            {incident.witnessExternalPeople.map((person) => (
              <ExternalPerson key={person.id} person={person} />
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
