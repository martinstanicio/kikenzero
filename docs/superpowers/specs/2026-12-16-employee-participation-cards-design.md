# Participación del empleado en la vista de detalle

## Intención y objetivo

Enriquecer la vista de detalle de empleado (`/empleados/[username]`) para mostrar todos los incidentes, observaciones rápidas, evaluaciones BOS y acciones en los que participa el empleado, organizados en cards independientes por entidad y tipo de participación, similares a las del Dashboard y Mi perfil.

## Enfoques considerados

1. **Consulta dedicada por empleado en el servidor (Elegido):** Agregar una consulta en `src/modules/employee/actions/read.ts` que obtenga desde Prisma únicamente los registros vinculados al `employeeId`, respetando los permisos `read` de cada módulo (`incident`, `quick-observation`, `bos-evaluation`, `action`). Evita cargar todos los registros de la planta en memoria y no requiere modificar `getIncidents()` (que actualmente no incluye `witnessEmployees` ni `manager`).
2. **Reutilizar los listados globales (`getIncidents`, `getQuickObservations`, `getBosEvaluations`, `getActions`) y filtrar en memoria:** Descartado por costo de memoria/consultas y porque `getIncidents()` no expone testigos ni gerente responsable.

## Diseño

- **Permisos:** Verificar `hasPermissions` para cada entidad (`incident: ["read"]`, `quick-observation: ["read"]`, `bos-evaluation: ["read"]`, `action: ["read"]`). Si no tiene permiso, no se consulta ni se muestra esa entidad.
- **Categorías (solo se renderiza la `Card` si tiene >= 1 elemento):**
  - **Incidentes** (última versión de cada `Incident`, ordenada por fecha del incidente descendente):
    - _Incidentes en los que fue involucrado_ (`involvedEmployees`)
    - _Incidentes en los que fue testigo_ (`witnessEmployees`)
    - _Incidentes como gerente responsable_ (`managerId`)
  - **Observaciones rápidas** (`QuickObservation` con `deletedAt: null`, ordenadas por `createdAt` descendente):
    - _Observaciones rápidas propuestas_ (`createdBy`)
    - _Observaciones rápidas revisadas_ (`reviewedBy`)
  - **Evaluaciones BOS** (`BosEvaluation`, ordenadas por `evaluationDate` descendente):
    - _BOS en las que fue evaluado_ (`observedId`)
    - _BOS que evaluó_ (`evaluatorId`)
  - **Acciones** (última versión y último estado de cada `Action`, ordenadas por `dueDate` ascendente):
    - _Acciones de las que es responsable_ (`responsibles`)
- **UI:** Debajo de `EmployeeIntroduction` y `EmployeeHierarchy`, un grid responsivo (`grid grid-cols-1 items-start gap-6 lg:grid-cols-2`) con una `Card` por categoría no vacía, usando `ItemGroup`, `Tooltip` y los componentes existentes (`IncidentItem`, `QuickObservationItem`, `BosEvaluationItem`, `ActionItem`) enlazando a sus respectivas rutas de detalle.
