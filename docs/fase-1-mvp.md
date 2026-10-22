# Fase 1 (MVP)

## 1. Introducción y Alcance

El presente documento describe el funcionamiento conceptual, el modelo de datos relacional y las reglas de negocio para la **Fase 1 (MVP)** del proyecto.

El objetivo central de esta primera etapa es sustituir el registro disperso en planillas de Excel y correos electrónicos por un **portal centralizado, ágil y confiable**, sustentado sobre cuatro pilares interconectados:

1. **Espejo Operativo de Safety AMP (Incidentes y Accidentes):**
   - Plataforma de captura crítica cuyo modelo de datos es **100% compatible con el sistema corporativo Safety AMP** (estándar para reportes a stakeholders).
   - Para la Fase 1 no existirá una integración automática por API, pero la pantalla y estructura en Kikenzero están diseñadas como un **puente operativo directo**: el equipo de HSE puede ingresar a Kikenzero y extraer/copiar de forma inmediata y sin esfuerzo todo el reporte estructurado para cargarlo en Safety AMP, eliminando reprocesamientos o interpretaciones manuales.
2. **BOS Cuantitativo (Behavioral Observation Scale):**
   - Sistema formal de evaluación conductual basado en escalas de frecuencia de 1 a 5 (_Casi nunca_, _Rara vez_, _A veces_, _Frecuentemente_, _Casi siempre_).
   - **Creación de Plantillas:** Reservada al equipo de **HSE**, quienes definen formularios con conductas críticas a observar según estándares de seguridad.
   - **Ejecución en Planta:** Completada por **Team Leaders (TL)** y **Group Leaders (GL)** para evaluar individualmente a los operarios observados en sus puestos de trabajo.
3. **Observaciones Rápidas de Seguridad en Planta (Hallazgos y Casi Incidentes):**
   - Canal abierto para **cualquier empleado de la planta (TM, TL, GL, etc.)** para reportar de forma ágil condiciones inseguras (ej. riesgo de tropiezo en un pasillo) o casi-incidentes / _near miss_ (ej. operador que casi se aprieta un dedo en una maniobra repetitiva).
4. **Motor Único de Acciones (Action Management - Núcleo Central):**
   - **Desacoplamiento Estructural mediante Tablas Intermedias:** La entidad `ACCION` se mantiene agnóstica de sus orígenes, vinculándose a través de tablas puente (`INCIDENTE_ACCION`, `BOS_EVALUACION_ACCION`, `OBSERVACION_ACCION`).
   - **Restricción de Origen Único:** Cada acción correctiva responde de manera unívoca a **una sola fuente de origen** (un _Incidente_, una _Evaluación BOS_ o una _Observación Rápida_). Un evento puede originar múltiples acciones ($1:N$), pero cada acción está vinculada exclusivamente a un único evento origen, garantizando trazabilidad causal estricta.
   - **Historial Inmutable mediante Puntero a la Versión Actual (_Current Version Pointer_):** La cabecera `ACCION` mantiene la identidad y el puntero a la versión activa (`version_actual_id`), mientras que cada edición genera una fila inalterable en `ACCION_VERSION`.
   - **Gobernanza Estricta de Cierre:** Los responsables implementan y adjuntan evidencias, pero **exclusivamente el personal de HSE tiene potestad para aprobar o rechazar el cierre formal de las acciones**.
5. **Landing "Mi Perfil de Seguridad" y Dashboard Básico:**
   - Vista de entrada con _Indicadores Leading_ (BOS ejecutadas, observaciones reportadas, acciones pendientes vs. cerradas y alertas de acciones vencidas) segmentada según rol (TM: propio; TL/GL: equipo a cargo; HSE/Gerencia: planta completa).

## 2. Diagrama Entidad-Relación (DER)

El siguiente diagrama detalla el modelo relacional implementado en Microsoft SQL Server a través de Prisma ORM, manteniendo el desacoplamiento mediante tablas intermedias, la restricción de origen único y el patrón de versionado con puntero a la versión actual.

```mermaid
erDiagram
    EMPLEADO {
        INT id PK
        VARCHAR(50) legajo UK
        NVARCHAR(100) nombre
        NVARCHAR(100) apellido
        NVARCHAR(150) email
        NVARCHAR(100) posicion "Operario, Team Leader, Group Leader, etc."
        NVARCHAR(150) unidad_organizativa "HUMAN RESOURCES, HEALTH AND SAFETY, etc."
        VARCHAR(20) status_ocupacion "Activo, Dado de baja"
        VARCHAR(20) rol "TM, TL, GL, HSE, GERENCIA"
    }

    SECTOR {
        INT id PK
        VARCHAR(50) codigo UK
        NVARCHAR(255) nombre
        NVARCHAR(MAX) descripcion
    }

    DANO_POTENCIAL {
        INT id PK
        NVARCHAR(255) descripcion
    }

    ACCION {
        INT id PK
        VARCHAR(50) codigo UK
        INT version_actual_id FK
    }

    ACCION_VERSION {
        INT id PK
        INT accion_id FK
        NVARCHAR(255) titulo
        NVARCHAR(MAX) descripcion
        INT responsable_id FK
        DATETIME2 fecha_inicio
        DATETIME2 fecha_objetivo
        DATETIME2 fecha_cierre
        VARCHAR(30) estado "PENDIENTE, EN_PROGRESO, EN_REVISION, CERRADA, RECHAZADA"
        NVARCHAR(MAX) evidencia
        NVARCHAR(MAX) observaciones_aprobador
        INT modified_por_id FK
        DATETIME2 modificado_en
    }

    INCIDENTE {
        INT id PK
        VARCHAR(100) titulo UK "YY.MM.DD_PLANT(Class)Type"
        NVARCHAR(MAX) descripcion
        DATETIME2 fecha_incidente
        TIME hora_incidente
        INT sector_id FK
        NVARCHAR(255) area_especifica
        NVARCHAR(255) maquina_equipo
        VARCHAR(50) turno
        INT gerente_responsable_id FK
        INT informante_id FK
        VARCHAR(50) shop_axis
        VARCHAR(100) operation_procedure
        VARCHAR(100) work_classification
        VARCHAR(50) degree_of_injury
        VARCHAR(50) yokoten_rank
        VARCHAR(100) type_of_employment
        VARCHAR(100) work_frequency
        VARCHAR(100) type_of_job
        BIT es_grabable
        BIT caso_privacidad
        BIT fuera_de_instalaciones
        VARCHAR(20) gravedad "BAJO, MEDIO, ALTO"
        DATETIME2 modificado_en
    }

    CLASIFICACION_INCIDENTE {
        INT id PK
        VARCHAR(10) codigo UK
        NVARCHAR(255) nombre
    }

    INCIDENTE_CLASIFICACION {
        INT incidente_id PK,FK
        INT clasificacion_id PK,FK
    }

    INCIDENTE_INVOLUCRADO {
        INT id PK
        INT incidente_id FK
        INT empleado_id FK
        VARCHAR(50) tipo_persona "Empleado, Contratista, Visita, etc."
    }

    INCIDENTE_TESTIGO {
        INT id PK
        INT incidente_id FK
        INT empleado_id FK
    }

    BOS_PLANTILLA {
        INT id PK
        VARCHAR(50) codigo UK
        NVARCHAR(255) titulo
        NVARCHAR(MAX) descripcion
        INT creador_id FK
        BIT activa
        DATETIME2 modificado_en
    }

    BOS_ITEM {
        INT id PK
        INT plantilla_id FK
        NVARCHAR(500) conducta_critica
    }

    BOS_EVALUACION {
        INT id PK
        INT plantilla_id FK
        INT evaluador_id FK
        INT observado_id FK
        INT sector_id FK
        DATETIME2 fecha_evaluacion
        DECIMAL(3,2) puntaje_promedio "Promedio escala 1-5"
        NVARCHAR(MAX) comentarios
        DATETIME2 modificado_en
    }

    BOS_RESPUESTA_ITEM {
        INT id PK
        INT evaluacion_id FK
        INT item_id FK
        TINYINT frecuencia "1: Casi nunca, ..., 5: Casi siempre"
    }

    OBSERVACION_RAPIDA {
        INT id PK
        VARCHAR(50) codigo UK
        INT informante_id FK
        INT sector_id FK
        NVARCHAR(255) area_especifica
        INT dano_potencial_id FK
        NVARCHAR(MAX) descripcion
        DATETIME2 modificado_en
    }

    INCIDENTE_ACCION {
        INT incidente_id FK
        INT accion_id PK,FK
    }

    BOS_EVALUACION_ACCION {
        INT evaluacion_id FK
        INT accion_id PK,FK
    }

    OBSERVACION_ACCION {
        INT observacion_id FK
        INT accion_id PK,FK
    }

    EMPLEADO ||--o{ ACCION : "crea acción"
    EMPLEADO ||--o{ ACCION_VERSION : "responsable de ejecutar"
    EMPLEADO ||--o{ ACCION_VERSION : "modifica/genera versión"
    EMPLEADO ||--o{ ACCION_VERSION : "aprueba formalmente (HSE)"
    EMPLEADO ||--o{ INCIDENTE : "informa incidente"
    EMPLEADO ||--o{ INCIDENTE : "gerente responsable"
    EMPLEADO ||--o{ INCIDENTE_INVOLUCRADO : "lesionado o involucrado"
    EMPLEADO ||--o{ INCIDENTE_TESTIGO : "testigo"
    EMPLEADO ||--o{ BOS_PLANTILLA : "diseñada por (HSE)"
    EMPLEADO ||--o{ BOS_EVALUACION : "evalúa como líder (TL/GL)"
    EMPLEADO ||--o{ BOS_EVALUACION : "evaluado en puesto (TM)"
    EMPLEADO ||--o{ OBSERVACION_RAPIDA : "reportada por cualquier TM/TL/GL"

    SECTOR ||--o{ INCIDENTE : "ocurre en"
    SECTOR ||--o{ BOS_EVALUACION : "evaluado en"
    SECTOR ||--o{ OBSERVACION_RAPIDA : "detectado en"

    DANO_POTENCIAL ||--o{ OBSERVACION_RAPIDA : "clasifica daño potencial en"

    INCIDENTE ||--o{ INCIDENTE_CLASIFICACION : "clasificado mediante"
    CLASIFICACION_INCIDENTE ||--o{ INCIDENTE_CLASIFICACION : "asigna categoría en"
    INCIDENTE ||--o{ INCIDENTE_INVOLUCRADO : "involucra a"
    INCIDENTE ||--o{ INCIDENTE_TESTIGO : "presenciado por"

    BOS_PLANTILLA ||--|{ BOS_ITEM : "define conductas críticas"
    BOS_PLANTILLA ||--o{ BOS_EVALUACION : "ejecutada mediante"
    BOS_EVALUACION ||--|{ BOS_RESPUESTA_ITEM : "contiene puntajes 1-5"
    BOS_ITEM ||--o{ BOS_RESPUESTA_ITEM : "puntuado en"

    INCIDENTE ||--o{ INCIDENTE_ACCION : "origina iniciativas en"
    ACCION ||--o| INCIDENTE_ACCION : "vinculada a incidente mediante"

    BOS_EVALUACION ||--o{ BOS_EVALUACION_ACCION : "origina corrección en"
    ACCION ||--o| BOS_EVALUACION_ACCION : "vinculada a evaluación mediante"

    OBSERVACION_RAPIDA ||--o{ OBSERVACION_ACCION : "origina contramedida en"
    ACCION ||--o| OBSERVACION_ACCION : "vinculada a observación mediante"

    ACCION ||--|{ ACCION_VERSION : "contiene historial de versiones"
    ACCION_VERSION ||--o| ACCION : "apuntada como versión vigente"
```

## 3. Modelo de Datos y Patrones Arquitectónicos

### 3.1. Safety AMP: Compatibilidad Estricta y Puente Operativo de Datos

Dado que Safety AMP es la herramienta corporativa donde se reportan los eventos a los stakeholders, la captura en Kikenzero debe garantizar **consistencia absoluta**:

- **Mapeo Exacto de Campos:**
  - Título estructurado según la nomenclatura global (`YY.MM.DD_PLANT(Class)Type`).
  - Desglose operativo completo: `SHOP axis`, `Operation Procedure`, `Work Classification`, `Degree of Injury`, `Yokoten Rank`, `Type of Employment`, `Work Frequency`, `Type of Job`, `Workstation Name or Area`.
  - Parámetros de gobernanza: `es_grabable`, `caso_privacidad`, `fuera_de_instalaciones`.
  - Catálogo de clasificaciones normalizado en la tabla maestra `CLASIFICACION_INCIDENTE` (atrapamiento en movimiento automático, choque con objetos pesados, choque con vehículo, caída en altura, contacto eléctrico, alta temperatura, etc.), vinculado mediante la tabla puente `INCIDENTE_CLASIFICACION` para permitir clasificaciones múltiples.
  - Clasificación de gravedad estandarizada: `BAJO`, `MEDIO` y `ALTO`.

### 3.2. BOS (Behavioral Observation Scale): Escala Cuantitativa Conductual

La metodología BOS no es un simple parte de novedades, sino un instrumento operativo de evaluación de hábitos seguros:

- **Estructura de Plantillas (`BOS_PLANTILLA` y `BOS_ITEM`):**
  - Diseñadas exclusivamente por el equipo de **HSE**.
  - Cada plantilla nuclea una serie de conductas críticas observables (ej. _"Verifica parada de máquina antes de destrabar material"_, _"Utiliza protección auditiva en zona de prensas"_).
- **Ejecución Periódica (`BOS_EVALUACION` y `BOS_RESPUESTA_ITEM`):**
  - El **Team Leader (TL)** o **Group Leader (GL)** selecciona a un operario de su equipo y observa su desempeño durante la jornada.
  - Cada ítem se puntúa rigurosamente en una escala Likert de frecuencia de 1 a 5:
    - **1 - Casi nunca (0% a 20% del tiempo)**
    - **2 - Rara vez (21% a 40% del tiempo)**
    - **3 - A veces (41% a 60% del tiempo)**
    - **4 - Frecuentemente (61% a 80% del tiempo)**
    - **5 - Casi siempre (81% a 100% del tiempo)**

### 3.3. Observaciones Rápidas de Planta e Integración con Matrices de Riesgo

Para fomentar la cultura preventiva y el reporte espontáneo desde las bases operativas:

- Cualquier empleado (`TM`, `TL`, `GL`, etc.) dispone de un acceso rápido ("Reportar Observación") en su móvil o terminal de planta.
- Permite registrar rápidamente **condiciones inseguras**, como riesgos físicos en las instalaciones, equipos de protección personal inadecuados o faltantes, etc.

### 3.4. Motor Único de Acciones: Tablas Intermedias, Origen Único y Versionado

El motor de acciones implementa una arquitectura desacoplada para auditoría forense y alta velocidad de consulta:

- **Desacoplamiento Estructural mediante Tablas Intermedias:**
  - La tabla `ACCION` no contiene columnas de claves foráneas hacia módulos particulares (`incidente_id`, etc.), preservando su independencia absoluta.
  - Las relaciones se canalizan mediante tablas puente: `INCIDENTE_ACCION`, `BOS_EVALUACION_ACCION`, `OBSERVACION_ACCION`.
- **Garantía de Origen Único:**
  - En cada tabla intermedia, la columna `accion_id` actúa como **clave primaria y restricción de unicidad (`UNIQUE`)**. Esto asegura matemáticamente que un incidente puede originar múltiples acciones ($1:N$), pero una acción nunca puede vincularse a más de un incidente.
  - A nivel de sistema, se garantiza exclusividad inter-tabla: una acción solo puede registrarse en **una única tabla intermedia** (su origen excluyente).
- **Patrón Puntero a la Versión Actual (_Current Version Pointer_):**
  - **Cabecera (`ACCION`):** Representa la identidad estable de la acción (`codigo`, `creador_id`, `modificado_en`). Contiene la clave foránea `version_actual_id` que apunta directamente a la versión vigente en `ACCION_VERSION`.
  - **Historial Inmutable (`ACCION_VERSION`):** Cada modificación (cambio de estado, reasignación de responsable, reprogramación de fecha objetivo o carga de evidencia) inserta una nueva fila.
  - **Consultas Óptimas sin Subqueries:** Las pantallas de "Mi Perfil", "Dashboard" y "Open Issues" obtienen la foto vigente mediante un simple `JOIN` indexado entre `ACCION` y `ACCION_VERSION` a través de `version_actual_id`, sin necesidad de calcular `MAX(modificado_en)` para obtener la versión más reciente.
  - **Resolución de Dependencia Circular:** En el alta inicial, la operación se ejecuta en una transacción atómica: se crea la cabecera `ACCION` con `version_actual_id = NULL`, se inserta la primera versión en `ACCION_VERSION`, y se actualiza el puntero de la cabecera con el ID recién generado.

## 4. Dinámica y Flujos de Negocio

### 4.1. Ciclo de Vida de las Acciones y Generación de Versiones

Cada evento o transición en el ciclo de vida de una acción genera una nueva versión inmutable vinculada a su cabecera estable:

```mermaid
sequenceDiagram
    participant O as Origen Único (Incidente / BOS / Observación)
    participant R as Responsable (TM / TL / GL)
    participant BD as Motor de Acciones (Kikenzero)
    participant HSE as Equipo de HSE

    O->>BD: Alta de Acción (Crea ACCION + INCIDENTE_ACCION + Versión 1 PENDIENTE)
    R->>BD: Inicia trabajo en planta (Crea Versión 2 EN_PROGRESO)
    Note over R: Aplica contramedida física o administrativa
    R->>BD: Carga evidencia de solución (Crea Versión 3 EN_REVISION)

    HSE->>BD: Audita la evidencia en piso o sistema
    alt Evidencia satisfactoria y eficaz
        HSE->>BD: Aprueba acción (Crea Versión 4 CERRADA)
    else Evidencia insuficiente o ineficaz
        HSE->>BD: Rechaza acción (Crea Versión 4 RECHAZADA)
    end
```

## 5. Regla de Nomenclatura Safety AMP

El título del incidente debe seguir estrictamente el patrón:

$$
\texttt{AA.MM.DD\_PLANT(Clase)Tipo}
$$

- **AA.MM.DD:** Fecha del incidente con 2 dígitos por componente (ej. `26.10.21`).
- **PLANT:** Abreviatura de la planta (ej. `TBAR`).
- **Clase:** Severidad entre paréntesis (ej. `(FA)`, `(D2)`, `(D1)`, `(LT)`).
- **Tipo:** Naturaleza del daño: `T` (_Trauma_) o `E` (_Ergonómico_).

Por ejemplo, `26.10.21_TBAR(FA)T`.

## 6. Segregación de Roles y Matriz de Permisos

El sistema establece una política de accesos por rol (RBAC) donde la autoridad de cierre y el diseño metodológico quedan rigurosamente custodiados por **HSE**:

| Funcionalidad / Módulo                                       |   TM   |     TL / GL     |  HSE   |
| :----------------------------------------------------------- | :----: | :-------------: | :----: |
| **Mi Perfil:** Visualización de KPIs                         | Propio | Propio + Equipo | Planta |
| **Reportar Observación Rápida**                              |   ✅   |       ✅        |   ✅   |
| **BOS:** Crear o editar plantillas y escalas                 |   ❌   |       ✅        |   ✅   |
| **BOS:** Ejecutar y calificar a sus TM (1-5)                 |   ❌   |       ✅        |   ✅   |
| **Safety AMP:** Carga de nuevos incidentes                   |   ❌   |       ✅        |   ✅   |
| **Motor de Acciones:** Aprobar o rechazar cierre de acciones |   ❌   |       ❌        |   ✅   |

## 7. Reglas de Validación en la Capa de Aplicación

Las siguientes directivas deben ser verificadas en las Server Actions de Next.js antes de persistir los cambios en Microsoft SQL Server:

1. **Exclusividad de Origen Único en Tablas Intermedias:**
   - Una `ACCION` solo puede existir en **una única tabla intermedia** (`INCIDENTE_ACCION`, `OBSERVACION_ACCION` o `BOS_EVALUACION_ACCION`).
   - En cada tabla intermedia, la columna `accion_id` debe ser única, imposibilitando que una misma acción pertenezca a múltiples incidentes, observaciones o evaluaciones simultáneamente.
2. **Inmutabilidad de Versiones:**
   - Ninguna fila existente en `ACCION_VERSION` puede ser modificada (`UPDATE`) ni eliminada (`DELETE`). Cualquier cambio en una acción debe ejecutarse como un `INSERT` en `ACCION_VERSION` y una actualización del puntero `version_actual_id` en `ACCION`.
3. **Exclusividad de Aprobación de Acciones:**
   - La transición del estado a `CERRADA` o `RECHAZADA` en una nueva `ACCION_VERSION` debe comprobar que el usuario autenticado (`modificad_por_id`) posea rol `HSE`. Cualquier intento de otro rol genera un error de autorización.
4. **Validación de Respuestas BOS:**
   - Toda respuesta en `BOS_RESPUESTA_ITEM` debe tener un valor entero estricto entre 1 y 5.
   - Un evaluador no puede evaluarse a sí mismo (`evaluador_id != observado_id`).
5. **Integridad de Clasificaciones de Incidentes:**
   - Todo incidente debe asociar al menos una clasificación válida de la tabla maestra `CLASIFICACION_INCIDENTE` mediante la tabla intermedia `INCIDENTE_CLASIFICACION`.
6. **Validación de Daño Potencial en Observaciones:**
   - El campo `dano_potencial_id` debe corresponder a un registro existente en la tabla maestra `DANO_POTENCIAL`.
