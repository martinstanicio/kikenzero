import Link from "next/link";

import { EmployeeItem } from "@/components/employee/employee-item";
import { ExternalPersonHoverCard } from "@/components/external-person/external-person-hover-card";
import { ExternalPersonItem } from "@/components/external-person/external-person-item";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { IncidentWithDetails } from "@/modules/incident/types";

type IncidentPeopleProps = React.ComponentProps<typeof Card> & {
  incident: IncidentWithDetails;
};

export function IncidentPeople({ incident, ...props }: IncidentPeopleProps) {
  return (
    <Card {...props}>
      <CardHeader>
        <CardTitle>Personas involucradas</CardTitle>
      </CardHeader>

      <CardContent>
        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium text-muted-foreground">Gerente responsable</span>
          <Tooltip>
            <TooltipTrigger
              render={
                <EmployeeItem
                  employee={incident.manager}
                  render={
                    incident.manager.username ? (
                      <Link href={`/empleados/${incident.manager.username}`} />
                    ) : undefined
                  }
                />
              }
            />
            <TooltipContent>Ver empleado</TooltipContent>
          </Tooltip>
        </div>

        <div className="flex flex-col gap-3">
          <span className="text-xs font-medium text-muted-foreground">Personas involucradas</span>

          <div className="flex flex-col gap-2">
            {incident.involvedEmployees.map((employee) => (
              <Tooltip key={employee.id}>
                <TooltipTrigger
                  render={
                    <EmployeeItem
                      employee={employee}
                      render={
                        employee.username ? (
                          <Link href={`/empleados/${employee.username}`} />
                        ) : undefined
                      }
                    />
                  }
                />
                <TooltipContent>Ver empleado</TooltipContent>
              </Tooltip>
            ))}

            {incident.involvedExternalPeople.map((externalPerson) => (
              <ExternalPersonHoverCard externalPerson={externalPerson} key={externalPerson.id}>
                <ExternalPersonItem
                  externalPerson={externalPerson}
                  render={<Link href={`/personas-externas/${externalPerson.id}`} />}
                />
              </ExternalPersonHoverCard>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <span className="text-xs font-medium text-muted-foreground">Testigos del incidente</span>

          <div className="flex flex-col gap-2">
            {incident.witnessEmployees.map((employee) => (
              <Tooltip key={employee.id}>
                <TooltipTrigger
                  render={
                    <EmployeeItem
                      employee={employee}
                      render={
                        employee.username ? (
                          <Link href={`/empleados/${employee.username}`} />
                        ) : undefined
                      }
                    />
                  }
                />
                <TooltipContent>Ver empleado</TooltipContent>
              </Tooltip>
            ))}

            {incident.witnessExternalPeople.map((externalPerson) => (
              <ExternalPersonHoverCard externalPerson={externalPerson} key={externalPerson.id}>
                <ExternalPersonItem
                  externalPerson={externalPerson}
                  render={<Link href={`/personas-externas/${externalPerson.id}`} />}
                />
              </ExternalPersonHoverCard>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
