# Módulo de Matrices de Riesgo

## 1. Introducción y Alcance

El presente documento describe el funcionamiento conceptual, el modelo de datos y las reglas de negocio para el módulo de **Matrices de Riesgo**. El sistema permite:

1. Gestionar la jerarquía de **Procesos**, **Subprocesos**, **Peligros** y **Riesgos**.
2. Evaluar cuantitativamente el nivel de riesgo inicial y proyectado para cada peligro.
3. Gestionar dinámicamente el **Plan de Acción** en función de los plazos temporales de las medidas.
4. Garantizar **trazabilidad histórica absoluta** mediante entidades inmutables.
5. Separar las revisiones operativas internas del registro de **Revisiones Oficiales** para auditorías.

## 2. Diagrama Entidad-Relación (DER)

```mermaid
erDiagram
    REVISION_OFICIAL {
        INT id PK
        DATETIME2 fecha_revision
        INT proceso_id FK
    }

    PROCESO {
        INT id PK
        VARCHAR(50) codigo
        NVARCHAR(255) nombre "Actividad productiva"
        INT cantidad_personal "Cantidad de personas expuestas"
        DATETIME2 fecha_revision
    }

    SUBPROCESO {
        INT id PK
        VARCHAR(50) codigo
        NVARCHAR(255) nombre
        NVARCHAR(MAX) descripcion
    }

    PELIGRO {
        INT id PK
        VARCHAR(50) codigo
        NVARCHAR(255) nombre "Fuente o condición de peligro"
        NVARCHAR(MAX) descripcion
        VARCHAR(255) tipo_tarea
        NVARCHAR(MAX) controles_ingenieria "Controles técnicos de ingeniería"
        NVARCHAR(MAX) comentarios "Observaciones y notas"
    }

    RIESGO {
        INT id PK
        VARCHAR(50) codigo
        DATETIME2 fecha_revision
        INT peligro_id FK
        INT dano_potencial_id FK
        INT consecuencia_id FK
        TINYINT frecuencia "1 a 4"
        TINYINT probabilidad "1 a 6"
        TINYINT severidad "1 a 10"
    }

    DANO_POTENCIAL {
        INT id PK
        NVARCHAR(255) descripcion
    }

    CONSECUENCIA_LESION {
        INT id PK
        NVARCHAR(255) descripcion
    }

    ELEMENTO_PROTECCION_PERSONAL {
        INT id PK
        NVARCHAR(255) nombre
    }

    PROGRAMA_CORPORATIVO_SEGURIDAD {
        INT id PK
        INT codigo
        NVARCHAR(255) nombre
    }

    IMAGEN {
        INT id PK
        VARCHAR(2048) src
        NVARCHAR(255) alt
    }

    MEDIDA {
        INT id PK
        NVARCHAR(255) nombre
        NVARCHAR(MAX) descripcion
        NVARCHAR(255) responsable
        DATETIME2 fecha_inicio
        DATETIME2 fecha_implementacion_objetivo
        DATETIME2 fecha_implementacion_real
    }

    PROCESO_COMPOSICION {
        INT id PK
        INT proceso_id FK "Revisión de proceso"
        INT subproceso_id FK "Subproceso participante"
        INT peligro_id FK "Peligro participante (opcional)"
        INT riesgo_id FK "Revisión de riesgo activa (opcional)"
    }

    RIESGO_EPP {
        INT riesgo_id PK,FK
        INT epp_id PK,FK
    }

    PELIGRO_PROGRAMA_SEGURIDAD {
        INT peligro_id PK,FK
        INT programa_id PK,FK
    }

    PELIGRO_IMAGEN {
        INT peligro_id PK,FK
        INT imagen_id PK,FK
    }

    RIESGO_MEDIDA {
        INT riesgo_id PK,FK
        INT medida_id PK,FK
    }

    PROCESO ||--o{ REVISION_OFICIAL : "marcada formalmente como"
    PROCESO ||--|{ PROCESO_COMPOSICION : "define matriz en"
    SUBPROCESO ||--o{ PROCESO_COMPOSICION : "reutilizado en"
    PELIGRO ||--o{ PROCESO_COMPOSICION : "asociado en"
    RIESGO ||--o{ PROCESO_COMPOSICION : "asociado en"
    PELIGRO ||--|{ RIESGO : "origina (1 a N)"
    DANO_POTENCIAL ||--o{ RIESGO : "define evento de"
    CONSECUENCIA_LESION ||--o{ RIESGO : "consecuencia evaluada"
    RIESGO ||--o{ RIESGO_EPP : "requiere"
    ELEMENTO_PROTECCION_PERSONAL ||--o{ RIESGO_EPP : "asignado a"
    PELIGRO ||--o{ PELIGRO_PROGRAMA_SEGURIDAD : "aplica control adm."
    PROGRAMA_CORPORATIVO_SEGURIDAD ||--o{ PELIGRO_PROGRAMA_SEGURIDAD : "asociado a"
    PELIGRO ||--o{ PELIGRO_IMAGEN : "documenta con"
    IMAGEN ||--o{ PELIGRO_IMAGEN : "asignada a"
    RIESGO ||--o{ RIESGO_MEDIDA : "asigna iniciativa"
    MEDIDA ||--o{ RIESGO_MEDIDA : "asociada a"
```

## 3. Modelo de Inmutabilidad y Compartición Estructural (_Structural Sharing_)

### 3.1. Principio de Inmutabilidad y Versionado

El modelo separa las entidades descriptivas estables de aquellas sujetas a evolución cuantitativa y temporal:

- **Entidades Versionadas (`PROCESO` y `RIESGO`):** Cuentan con `fecha_revision` y `codigo`. Son estrictamente inmutables: **ningún registro existente se edita (`UPDATE`) ni se borra (`DELETE`)**. Cada nueva evaluación técnica o ajuste de medidas genera una nueva fila con la fecha correspondiente.
- **Entidades Descriptivas Reutilizables (`SUBPROCESO` y `PELIGRO`):** Actúan como catálogos descriptivos estables de las estaciones y fuentes de peligro identificadas. Se referencian por su `id` en la composición. Si alguna de ellas sufriera una redefinición estructural profunda, se crea una nueva fila con su nuevo `id`, preservando intactos los registros históricos de los procesos que apuntaban a la versión previa.

### 3.2. Tabla de Composición (`PROCESO_COMPOSICION`)

Para evitar duplicar entidades completas en cascada cuando solo cambia un elemento, el sistema utiliza el patrón de **compartición estructural** mediante la tabla `PROCESO_COMPOSICION`:

- Una revisión específica de `PROCESO` define su matriz completa declarando las tuplas `(id, proceso_id, subproceso_id, peligro_id?, riesgo_id?)`. Cuenta con una clave primaria autoincremental (`id`) y permite que `peligro_id` y `riesgo_id` sean opcionales (`NULL`).
- **Construcción Progresiva:** Esta flexibilidad permite registrar subprocesos y peligros en el proceso antes de que se hayan evaluado riesgos formales, sin romper la integridad relacional ni el modelo de inmutabilidad.
- **Reutilización de Subprocesos y Peligros:** Cuando un riesgo se reevalúa o actualiza sus medidas, se crea una nueva versión de `RIESGO` y una nueva versión de `PROCESO`, pero el `SUBPROCESO` y el `PELIGRO` existentes se reutilizan directamente sin duplicarse.
- **Múltiples Riesgos por Peligro:** Un mismo peligro (ej. "Trabajo en altura") puede originar múltiples registros de `RIESGO` (ej. "Caída de personas", "Caída de herramientas") asociados bajo el mismo `peligro_id`.
- **Reutilización ante cambios en Subprocesos:** Si se modifica la descripción de un subproceso creando una nueva fila, los peligros y riesgos existentes se asocian al nuevo subproceso en la nueva composición sin recrearse.

## 4. Dinámica de Evaluación de Riesgos y Plan de Acción

### 4.1. Concepto de Evaluación Única por Riesgo

Cada fila de `RIESGO` almacena la frecuencia ($F$), probabilidad ($P$), severidad ($S$), daño potencial y consecuencia o lesión del riesgo asociado.

Esta evaluación de riesgo representa el **nivel de riesgo estimado asumiendo que todas las medidas asociadas a dicha revisión están implementadas**.

### 4.2. Flujo del "Día 0" (Alta Inicial de un Riesgo)

Cuando se identifica un riesgo por primera vez:

1. Se crea la **Revisión 1** del riesgo con su evaluación cuantitativa de partida y **sin ninguna medida asociada**.
2. Al tener cero medidas pendientes, todas sus medidas están implementadas por definición. Esta versión establece formalmente la **línea base de Riesgo Actual**.

### 4.3. Flujo de Mejora Continua y Plan de Acción

Cuando el equipo de HSE planifica medidas para mitigar ese riesgo:

1. Se crea una **nueva revisión** del riesgo (mismo `codigo`, nueva `fecha_revision`).
2. Se vinculan a través de `RIESGO_MEDIDA` las nuevas medidas a implementar, con sus fechas futuras de implementación objetivo.
3. Se genera una nueva revisión de `PROCESO` vinculando este nuevo riesgo en `PROCESO_COMPOSICION`.

### 4.4. Proyección Dinámica de la Matriz a una Fecha de Corte $T$

Al consultar la matriz de riesgo a una fecha/hora de corte $T$, el sistema evalúa el estado de cada riesgo y clasifica sus columnas de forma dinámica.

```mermaid
flowchart TD
    subgraph Entrada
        Check{"¿Tiene medidas pendientes a la fecha T?"}
    end

    subgraph EscenarioA["Escenario A: Todas las medidas implementadas"]
        Check -- "NO tiene pendientes" --> EstA["Todas sus medidas están implementadas"]
        EstA --> A1["El riesgo actual es el indicado por la revisión actual"]
        EstA --> A3["No se muestra plan de acción"]
    end

    subgraph EscenarioB["Escenario B: Medidas pendientes"]
        Check -- "SÍ tiene pendientes" --> EstB["Existen medidas en curso a la fecha T"]
        EstB --> B1["El plan de acción contiene las medidas pendientes"]
        EstB --> B2["El riesgo residual del plan de acción es el indicado por la revisión actual"]
        EstB --> BuscarPrev["Buscar la última revisión sin medidas pendientes"]
        BuscarPrev --> B3["El riesgo actual es el indicado por esa revisión previa"]
    end
```

### 4.5. Regla de Cumplimiento Parcial

- Si un plan de acción consta de múltiples medidas y **solo se completan algunas**, el riesgo formal vigente **se mantiene en el Riesgo Actual previo**. El sistema no asume reducciones intermedias automáticas.
- Si el equipo de seguridad desea reconocer formalmente una mejora intermedia antes de terminar todas las medidas, debe realizar una **nueva revisión explícita** del riesgo.

## 5. Fórmulas de Cálculo del Riesgo

La severidad y probabilidad cuantitativa definen la categoría del riesgo. Esta categoría **no se almacena en base de datos**; se calcula en el momento por ser una operación sencilla.

$$C = F + P + S$$

Donde la frecuencia $F \in [1, 4]$, la probabilidad $P \in [1, 6]$, y la severidad $S \in [1, 10]$. Por tanto $3 \le C \le 20$.

$$
\text{Categoría} = \begin{cases}
\textbf{I (Riesgo Bajo)} & \text{si } 3 \le C \le 7 \\
\textbf{II (Riesgo Medio)} & \text{si } 8 \le C \le 11 \\
\textbf{III (Riesgo Alto)} & \text{si } 12 \le C \le 20 \\
\end{cases}
$$

## 6. Segregación de Revisiones Internas vs. Revisiones Oficiales

El sistema resuelve la tensión entre el trabajo operativo diario de planta y las exigencias de un reporte de auditoría formal mediante la separación de **revisiones internas** y **revisiones oficiales**.

```mermaid
sequenceDiagram
    participant HSE as HSE
    participant BD as Matriz de Riesgo
    participant A as Auditoría

    HSE->>BD: Crea Rev. 1 (Base)
    HSE->>BD: Crea Rev. 2 (Ajuste menor de ingeniería)
    HSE->>BD: Crea Rev. 3 (Nuevas medidas para el plan de acción)
    HSE->>BD: Crea Rev. 4 (Actualización de plazos)

    Note over HSE,A: Hito formal de cierre anual
    HSE->>BD: Selecciona Rev. 4 y registra como revisión oficial
    A->>BD: Consulta matrices de riesgo
    BD-->>A: Devuelve únicamente las versiones oficiales (Rev. 4)
```

Las **revisiones internas** trabajan directamente con `PROCESO`. Es el espacio de trabajo activo donde HSE actualiza medidas, evalúa riesgos y ajusta fechas libremente.

Las **revisiones oficiales** trabajan con `REVISION_OFICIAL`. Son un marcador inmutable que vincula una fecha con un `proceso_id` específico. Permite que se audite la evolución formal año a año (o tan frecuente como se desee) sin verse abrumado por las decenas de micro-revisiones intermedias.

## 7. Reglas de Validación en la Capa de Aplicación

Debido a que el motor de base de datos es MSSQL Server y no utiliza tipos `ENUM` nativos, las siguientes reglas de integridad deben ser **garantizadas por la capa de aplicación**:

- El `PELIGRO.tipo_tarea` solo puede ser `RUTINARIA`, `NO_RUTINARIA` o `EMERGENCIA`
- Los valores numéricos relacionados a la evaluación de riesgo (`RIESGO.frecuencia`, `RIESGO.probabilidad`, `RIESGO.severidad`) deben respetar los rangos definidos en [5. Fórmulas de Cálculo del Riesgo](#5-fórmulas-de-cálculo-del-riesgo).

Además, al gestionar medidas, la fechas de implementación objetivo y real deben ser posteriores a la fecha de inicio de la medida.
