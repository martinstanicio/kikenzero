# Diseño: Creación inline en Combobox y Clasificaciones en IncidentForm

## Objetivo

Permitir crear nuevos elementos directamente desde `SingleCombobox` y `MultiCombobox` mediante un callback opcional `onCreate`, comenzando por el campo **Clasificaciones** en `IncidentForm`, persistiendo en base de datos únicamente cuando el formulario de incidente se envía con éxito.

## Enfoque aprobado

1. **Primitiva `ComboboxCreate` en `src/components/ui/combobox.tsx`**:
   - Componente reutilizable dentro de `ComboboxContent` que muestra `+ Crear "<texto>"` cuando el texto buscado (recortado) no coincide exactamente (case-insensitive) con ningún ítem existente.
   - Al ejecutarse, invoca `onCreate`, limpia el filtro y mantiene la experiencia fluida del dropdown.
2. **Extensión de `SingleCombobox` y `MultiCombobox`**:
   - Prop opcional `onCreate?: (query: string) => T | Promise<T | undefined> | undefined`.
   - Control de `inputValue` interno para detectar coincidencias exactas y mostrar `ComboboxCreate` cuando corresponda.
   - Al crear un ítem, se selecciona automáticamente (`onChange(created.id)` en `SingleCombobox`, o se agrega a `values` en `MultiCombobox`).
3. **Clasificaciones diferidas en `IncidentForm` y acciones de incidente**:
   - `getIncidentFormData` incluye `canCreateClassification` (`hasPermissions({ classification: ["create"] })`).
   - En `IncidentForm`, si `canCreateClassification` es `true`, `onCreate` crea un ítem temporal con `id` negativo (`-1`, `-2`, …), lo añade a la lista local y lo selecciona.
   - Al enviar el formulario, los IDs negativos seleccionados se transforman en `newClassifications: string[]` (los quitados antes de enviar se descartan).
   - `createIncident` y `updateIncident` validan `classification: ["create"]` si `newClassifications.length > 0`, crean (o reutilizan si ya existe activa) cada clasificación dentro del mismo `prisma.$transaction`, las conectan al `incidentVersion` y revalidan `/config/clasificaciones`. `hasIncidentChanges` considera `newClassifications.length > 0`.
