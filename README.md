# Kikenzero

Sistema que permita a cualquier empleado realizar observaciones de seguridad, y a HSE registrar incidentes, y hacer un seguimiento de acciones correctivas. Incluye un dashboard con KPIs y gráficos útiles.

## Dashboard

El dashboard busca ser breve, mostrando ciertos datos que resultan útiles en el día a día, como **días desde el último incidente de cada tipo**; un **análisis de los últimos 30 días**, incluyendo los siguiente elementos:

- Cantidad de cada tipo de incidente
- Gráfico de torta representando la utilización del EPP
- Vista de calendario mostrando los días donde hubo incidentes

Y finalmente una sección de novedades, mostrando la cantidad de **observaciones pendientes de revisión** y **acciones correctivas no finalizadas**.

## Análisis del año fiscal o mes

Una sección dedicada específicamente a analizar un año fiscal (FY) o mes en específico, y **compararlo con el anterior**, mostrando una serie de indicadores y visuales:

- Cantidad de incidentes de cada tipo
- Incidentes por turno
- Incidentes por área
- Pirámide de bird
- Matriz de riesgo (severidad y probabilidad)
- Categorización de incidentes según Stop Six Plus Three
- Detalle de utilización de cada EPP (clasificado en bien utilizado, no utilizado o mal utilizado)

Específicamente para el análisis de un año fiscal, se muestra el cumplimiento o incumplimiento de la cantidad objetivo de cada tipo de incidente, y un gráfico de incidentes por mes.

Por otro lado, si el análisis es de un mes, se muestra una vista calendario de los incidentes, al igual que en el dashboard.

## Incidentes, observaciones, acciones correctivas y empleados

La aplicación también tendrá secciones dedicadas a ver el listado completo de incidentes, observaciones, acciones correctivas o empleados, y todas sus acciones relacionadas, por ejemplo:

- Ver el reporte completo de un incidente, incluyendo las lesiones de los involucrados y su utilización del EPP
- Evaluar riesgo asociado a un incidente, en base a su probabilidad y severidad
- Realizar observaciones de forma anónima
- Iniciar acciones correctivas partiendo de incidentes u observaciones
- Ver el historial de incidentes de cada empleado, y las acciones correctivas de las cuales es responsable
