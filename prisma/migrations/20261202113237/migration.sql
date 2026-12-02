BEGIN TRY

BEGIN TRAN;

-- CreateTable
CREATE TABLE [dbo].[REVISION_OFICIAL] (
    [id] INT NOT NULL IDENTITY(1,1),
    [fecha_revision] DATETIME2 NOT NULL,
    [proceso_id] INT NOT NULL,
    CONSTRAINT [REVISION_OFICIAL_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[PROCESO] (
    [id] INT NOT NULL IDENTITY(1,1),
    [codigo] VARCHAR(50) NOT NULL,
    [nombre] NVARCHAR(255) NOT NULL,
    [cantidad_personal] INT NOT NULL,
    [fecha_revision] DATETIME2 NOT NULL,
    CONSTRAINT [PROCESO_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[SUBPROCESO] (
    [id] INT NOT NULL IDENTITY(1,1),
    [codigo] VARCHAR(50) NOT NULL,
    [nombre] NVARCHAR(255) NOT NULL,
    [descripcion] NVARCHAR(max) NOT NULL,
    CONSTRAINT [SUBPROCESO_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[PELIGRO] (
    [id] INT NOT NULL IDENTITY(1,1),
    [codigo] VARCHAR(50) NOT NULL,
    [nombre] NVARCHAR(255) NOT NULL,
    [descripcion] NVARCHAR(max) NOT NULL,
    [tipo_tarea] VARCHAR(255) NOT NULL,
    [controles_ingenieria] NVARCHAR(max),
    [comentarios] NVARCHAR(max),
    CONSTRAINT [PELIGRO_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[RIESGO] (
    [id] INT NOT NULL IDENTITY(1,1),
    [codigo] VARCHAR(50) NOT NULL,
    [fecha_revision] DATETIME2 NOT NULL,
    [peligro_id] INT NOT NULL,
    [dano_potencial_id] INT NOT NULL,
    [consecuencia_id] INT NOT NULL,
    [frecuencia] TINYINT NOT NULL,
    [probabilidad] TINYINT NOT NULL,
    [severidad] TINYINT NOT NULL,
    CONSTRAINT [RIESGO_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[DANO_POTENCIAL] (
    [id] INT NOT NULL IDENTITY(1,1),
    CONSTRAINT [DANO_POTENCIAL_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[DANO_POTENCIAL_VERSION] (
    [id] INT NOT NULL IDENTITY(1,1),
    [dano_potencial_id] INT NOT NULL,
    [descripcion] NVARCHAR(255) NOT NULL,
    [activo] BIT NOT NULL CONSTRAINT [DANO_POTENCIAL_VERSION_activo_df] DEFAULT 1,
    [actualizado_en] DATETIME2 NOT NULL CONSTRAINT [DANO_POTENCIAL_VERSION_actualizado_en_df] DEFAULT CURRENT_TIMESTAMP,
    [actualizado_por_id] INT NOT NULL,
    CONSTRAINT [DANO_POTENCIAL_VERSION_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[CONSECUENCIA_LESION] (
    [id] INT NOT NULL IDENTITY(1,1),
    CONSTRAINT [CONSECUENCIA_LESION_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[CONSECUENCIA_LESION_VERSION] (
    [id] INT NOT NULL IDENTITY(1,1),
    [consecuencia_lesion_id] INT NOT NULL,
    [descripcion] NVARCHAR(255) NOT NULL,
    [activo] BIT NOT NULL CONSTRAINT [CONSECUENCIA_LESION_VERSION_activo_df] DEFAULT 1,
    [actualizado_en] DATETIME2 NOT NULL CONSTRAINT [CONSECUENCIA_LESION_VERSION_actualizado_en_df] DEFAULT CURRENT_TIMESTAMP,
    [actualizado_por_id] INT NOT NULL,
    CONSTRAINT [CONSECUENCIA_LESION_VERSION_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[ELEMENTO_PROTECCION_PERSONAL] (
    [id] INT NOT NULL IDENTITY(1,1),
    CONSTRAINT [ELEMENTO_PROTECCION_PERSONAL_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[ELEMENTO_PROTECCION_PERSONAL_VERSION] (
    [id] INT NOT NULL IDENTITY(1,1),
    [elemento_proteccion_personal_id] INT NOT NULL,
    [nombre] NVARCHAR(255) NOT NULL,
    [activo] BIT NOT NULL CONSTRAINT [ELEMENTO_PROTECCION_PERSONAL_VERSION_activo_df] DEFAULT 1,
    [actualizado_en] DATETIME2 NOT NULL CONSTRAINT [ELEMENTO_PROTECCION_PERSONAL_VERSION_actualizado_en_df] DEFAULT CURRENT_TIMESTAMP,
    [actualizado_por_id] INT NOT NULL,
    CONSTRAINT [ELEMENTO_PROTECCION_PERSONAL_VERSION_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[PROGRAMA_CORPORATIVO_SEGURIDAD] (
    [id] INT NOT NULL IDENTITY(1,1),
    CONSTRAINT [PROGRAMA_CORPORATIVO_SEGURIDAD_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[PROGRAMA_CORPORATIVO_SEGURIDAD_VERSION] (
    [id] INT NOT NULL IDENTITY(1,1),
    [programa_corporativo_seguridad_id] INT NOT NULL,
    [codigo] INT NOT NULL,
    [nombre] NVARCHAR(255) NOT NULL,
    [activo] BIT NOT NULL CONSTRAINT [PROGRAMA_CORPORATIVO_SEGURIDAD_VERSION_activo_df] DEFAULT 1,
    [actualizado_en] DATETIME2 NOT NULL CONSTRAINT [PROGRAMA_CORPORATIVO_SEGURIDAD_VERSION_actualizado_en_df] DEFAULT CURRENT_TIMESTAMP,
    [actualizado_por_id] INT NOT NULL,
    CONSTRAINT [PROGRAMA_CORPORATIVO_SEGURIDAD_VERSION_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[MEDIDA] (
    [id] INT NOT NULL IDENTITY(1,1),
    [nombre] NVARCHAR(255) NOT NULL,
    [descripcion] NVARCHAR(max) NOT NULL,
    [responsable] NVARCHAR(255) NOT NULL,
    [fecha_inicio] DATETIME2 NOT NULL,
    [fecha_implementacion_objetivo] DATETIME2 NOT NULL,
    [fecha_implementacion_real] DATETIME2,
    CONSTRAINT [MEDIDA_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[PROCESO_COMPOSICION] (
    [id] INT NOT NULL IDENTITY(1,1),
    [proceso_id] INT NOT NULL,
    [subproceso_id] INT NOT NULL,
    [peligro_id] INT,
    [riesgo_id] INT,
    CONSTRAINT [PROCESO_COMPOSICION_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[EMPLEADO] (
    [id] INT NOT NULL IDENTITY(1,1),
    [legajo] INT NOT NULL,
    [nombre] NVARCHAR(255) NOT NULL,
    [email] NVARCHAR(255) NOT NULL,
    [email_verificado] BIT NOT NULL CONSTRAINT [EMPLEADO_email_verificado_df] DEFAULT 0,
    [imagen] NVARCHAR(255),
    [posicion] NVARCHAR(255) NOT NULL,
    [unidad_organizativa] NVARCHAR(255) NOT NULL,
    [supervisor_id] INT NOT NULL,
    [activo] BIT NOT NULL CONSTRAINT [EMPLEADO_activo_df] DEFAULT 1,
    [rol] VARCHAR(50) CONSTRAINT [EMPLEADO_rol_df] DEFAULT 'tm',
    [banned] BIT CONSTRAINT [EMPLEADO_banned_df] DEFAULT 0,
    [ban_reason] NVARCHAR(255),
    [ban_expires] DATETIME2,
    [creado_en] DATETIME2 NOT NULL CONSTRAINT [EMPLEADO_creado_en_df] DEFAULT CURRENT_TIMESTAMP,
    [actualizado_en] DATETIME2 NOT NULL,
    CONSTRAINT [EMPLEADO_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [EMPLEADO_legajo_key] UNIQUE NONCLUSTERED ([legajo]),
    CONSTRAINT [EMPLEADO_email_key] UNIQUE NONCLUSTERED ([email])
);

-- CreateTable
CREATE TABLE [dbo].[SESION] (
    [id] INT NOT NULL IDENTITY(1,1),
    [expira_en] DATETIME2 NOT NULL,
    [token] NVARCHAR(255) NOT NULL,
    [creado_en] DATETIME2 NOT NULL CONSTRAINT [SESION_creado_en_df] DEFAULT CURRENT_TIMESTAMP,
    [actualizado_en] DATETIME2 NOT NULL,
    [direccion_ip] VARCHAR(50),
    [agente_usuario] NVARCHAR(255),
    [user_id] INT NOT NULL,
    [impersonated_by] NVARCHAR(255),
    CONSTRAINT [SESION_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [SESION_token_key] UNIQUE NONCLUSTERED ([token])
);

-- CreateTable
CREATE TABLE [dbo].[CUENTA] (
    [id] INT NOT NULL IDENTITY(1,1),
    [cuenta_id] NVARCHAR(255) NOT NULL,
    [proveedor_id] VARCHAR(50) NOT NULL,
    [user_id] INT NOT NULL,
    [access_token] NVARCHAR(max),
    [refresh_token] NVARCHAR(max),
    [id_token] NVARCHAR(max),
    [access_token_expires_at] DATETIME2,
    [refresh_token_expires_at] DATETIME2,
    [scope] NVARCHAR(255),
    [password] NVARCHAR(255),
    [creado_en] DATETIME2 NOT NULL CONSTRAINT [CUENTA_creado_en_df] DEFAULT CURRENT_TIMESTAMP,
    [actualizado_en] DATETIME2 NOT NULL,
    CONSTRAINT [CUENTA_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[VERIFICACION] (
    [id] INT NOT NULL IDENTITY(1,1),
    [identificador] NVARCHAR(255) NOT NULL,
    [valor] NVARCHAR(255) NOT NULL,
    [expira_en] DATETIME2 NOT NULL,
    [creado_en] DATETIME2 CONSTRAINT [VERIFICACION_creado_en_df] DEFAULT CURRENT_TIMESTAMP,
    [actualizado_en] DATETIME2,
    CONSTRAINT [VERIFICACION_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[ROL] (
    [id] INT NOT NULL IDENTITY(1,1),
    [nombre] NVARCHAR(255) NOT NULL,
    [descripcion] NVARCHAR(255) NOT NULL,
    CONSTRAINT [ROL_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [ROL_nombre_key] UNIQUE NONCLUSTERED ([nombre])
);

-- CreateTable
CREATE TABLE [dbo].[PERMISO] (
    [modulo] VARCHAR(50) NOT NULL,
    [accion] VARCHAR(50) NOT NULL,
    [nombre] NVARCHAR(255) NOT NULL,
    [descripcion] NVARCHAR(255) NOT NULL,
    CONSTRAINT [PERMISO_pkey] PRIMARY KEY CLUSTERED ([modulo],[accion])
);

-- CreateTable
CREATE TABLE [dbo].[ROL_PERMISO] (
    [rol_id] INT NOT NULL,
    [permiso_modulo] VARCHAR(50) NOT NULL,
    [permiso_accion] VARCHAR(50) NOT NULL,
    CONSTRAINT [ROL_PERMISO_pkey] PRIMARY KEY CLUSTERED ([rol_id],[permiso_modulo],[permiso_accion])
);

-- CreateTable
CREATE TABLE [dbo].[INCIDENTE] (
    [id] INT NOT NULL IDENTITY(1,1),
    CONSTRAINT [INCIDENTE_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[INCIDENTE_VERSION] (
    [id] INT NOT NULL IDENTITY(1,1),
    [incidente_id] INT NOT NULL,
    [titulo] VARCHAR(50) NOT NULL,
    [tipo] CHAR(1) NOT NULL,
    [descripcion] NVARCHAR(max) NOT NULL,
    [fecha_hora_incidente] DATETIME2 NOT NULL,
    [ubicacion] NVARCHAR(255) NOT NULL,
    [area] NVARCHAR(255),
    [departamento_id] INT NOT NULL,
    [gerente_responsable_id] INT NOT NULL,
    [maquina_equipo] NVARCHAR(255) NOT NULL,
    [severidad_id] INT NOT NULL,
    [shop_axis_id] INT NOT NULL,
    [operation_procedure_id] INT NOT NULL,
    [work_classification_id] INT NOT NULL,
    [degree_of_injury_id] INT NOT NULL,
    [yokoten_rank_id] INT NOT NULL,
    [employment_type_id] INT NOT NULL,
    [work_frequency_id] INT NOT NULL,
    [job_type_id] INT NOT NULL,
    [nombre_estacion_trabajo] NVARCHAR(255) NOT NULL,
    [es_grabable] BIT NOT NULL,
    [es_caso_privacidad] BIT NOT NULL,
    [es_fuera_instalaciones] BIT NOT NULL,
    [activo] BIT NOT NULL CONSTRAINT [INCIDENTE_VERSION_activo_df] DEFAULT 1,
    [actualizado_en] DATETIME2 NOT NULL CONSTRAINT [INCIDENTE_VERSION_actualizado_en_df] DEFAULT CURRENT_TIMESTAMP,
    [actualizado_por_id] INT NOT NULL,
    CONSTRAINT [INCIDENTE_VERSION_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[DEPARTAMENTO] (
    [id] INT NOT NULL IDENTITY(1,1),
    CONSTRAINT [DEPARTAMENTO_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[DEPARTAMENTO_VERSION] (
    [id] INT NOT NULL IDENTITY(1,1),
    [departamento_id] INT NOT NULL,
    [codigo] VARCHAR(50) NOT NULL,
    [nombre] NVARCHAR(255) NOT NULL,
    [activo] BIT NOT NULL CONSTRAINT [DEPARTAMENTO_VERSION_activo_df] DEFAULT 1,
    [actualizado_en] DATETIME2 NOT NULL CONSTRAINT [DEPARTAMENTO_VERSION_actualizado_en_df] DEFAULT CURRENT_TIMESTAMP,
    [actualizado_por_id] INT NOT NULL,
    CONSTRAINT [DEPARTAMENTO_VERSION_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[OBSERVACION_RAPIDA] (
    [id] INT NOT NULL IDENTITY(1,1),
    [codigo] VARCHAR(50) NOT NULL,
    [departamento_id] INT NOT NULL,
    [area] NVARCHAR(255) NOT NULL,
    [descripcion] NVARCHAR(max) NOT NULL,
    [estado] VARCHAR(50) NOT NULL CONSTRAINT [OBSERVACION_RAPIDA_estado_df] DEFAULT 'pendiente',
    [creado_en] DATETIME2 NOT NULL CONSTRAINT [OBSERVACION_RAPIDA_creado_en_df] DEFAULT CURRENT_TIMESTAMP,
    [creado_por_id] INT NOT NULL,
    [revisado_en] DATETIME2,
    [revisado_por_id] INT,
    [eliminado_en] DATETIME2,
    [eliminado_por_id] INT,
    CONSTRAINT [OBSERVACION_RAPIDA_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [OBSERVACION_RAPIDA_codigo_key] UNIQUE NONCLUSTERED ([codigo])
);

-- CreateTable
CREATE TABLE [dbo].[SEVERIDAD] (
    [id] INT NOT NULL IDENTITY(1,1),
    CONSTRAINT [SEVERIDAD_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[SEVERIDAD_VERSION] (
    [id] INT NOT NULL IDENTITY(1,1),
    [severidad_id] INT NOT NULL,
    [codigo] VARCHAR(10) NOT NULL,
    [nombre] NVARCHAR(255) NOT NULL,
    [color] VARCHAR(50) NOT NULL CONSTRAINT [SEVERIDAD_VERSION_color_df] DEFAULT 'info',
    [activo] BIT NOT NULL CONSTRAINT [SEVERIDAD_VERSION_activo_df] DEFAULT 1,
    [actualizado_en] DATETIME2 NOT NULL CONSTRAINT [SEVERIDAD_VERSION_actualizado_en_df] DEFAULT CURRENT_TIMESTAMP,
    [actualizado_por_id] INT NOT NULL,
    CONSTRAINT [SEVERIDAD_VERSION_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[SHOP_AXIS] (
    [id] INT NOT NULL IDENTITY(1,1),
    CONSTRAINT [SHOP_AXIS_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[SHOP_AXIS_VERSION] (
    [id] INT NOT NULL IDENTITY(1,1),
    [shop_axis_id] INT NOT NULL,
    [nombre] NVARCHAR(255) NOT NULL,
    [activo] BIT NOT NULL CONSTRAINT [SHOP_AXIS_VERSION_activo_df] DEFAULT 1,
    [actualizado_en] DATETIME2 NOT NULL CONSTRAINT [SHOP_AXIS_VERSION_actualizado_en_df] DEFAULT CURRENT_TIMESTAMP,
    [actualizado_por_id] INT NOT NULL,
    CONSTRAINT [SHOP_AXIS_VERSION_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[OPERATION_PROCEDURE] (
    [id] INT NOT NULL IDENTITY(1,1),
    CONSTRAINT [OPERATION_PROCEDURE_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[OPERATION_PROCEDURE_VERSION] (
    [id] INT NOT NULL IDENTITY(1,1),
    [operation_procedure_id] INT NOT NULL,
    [nombre] NVARCHAR(255) NOT NULL,
    [activo] BIT NOT NULL CONSTRAINT [OPERATION_PROCEDURE_VERSION_activo_df] DEFAULT 1,
    [actualizado_en] DATETIME2 NOT NULL CONSTRAINT [OPERATION_PROCEDURE_VERSION_actualizado_en_df] DEFAULT CURRENT_TIMESTAMP,
    [actualizado_por_id] INT NOT NULL,
    CONSTRAINT [OPERATION_PROCEDURE_VERSION_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[WORK_CLASSIFICATION] (
    [id] INT NOT NULL IDENTITY(1,1),
    CONSTRAINT [WORK_CLASSIFICATION_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[WORK_CLASSIFICATION_VERSION] (
    [id] INT NOT NULL IDENTITY(1,1),
    [work_classification_id] INT NOT NULL,
    [nombre] NVARCHAR(255) NOT NULL,
    [activo] BIT NOT NULL CONSTRAINT [WORK_CLASSIFICATION_VERSION_activo_df] DEFAULT 1,
    [actualizado_en] DATETIME2 NOT NULL CONSTRAINT [WORK_CLASSIFICATION_VERSION_actualizado_en_df] DEFAULT CURRENT_TIMESTAMP,
    [actualizado_por_id] INT NOT NULL,
    CONSTRAINT [WORK_CLASSIFICATION_VERSION_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[DEGREE_OF_INJURY] (
    [id] INT NOT NULL IDENTITY(1,1),
    CONSTRAINT [DEGREE_OF_INJURY_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[DEGREE_OF_INJURY_VERSION] (
    [id] INT NOT NULL IDENTITY(1,1),
    [degree_of_injury_id] INT NOT NULL,
    [nombre] NVARCHAR(255) NOT NULL,
    [activo] BIT NOT NULL CONSTRAINT [DEGREE_OF_INJURY_VERSION_activo_df] DEFAULT 1,
    [actualizado_en] DATETIME2 NOT NULL CONSTRAINT [DEGREE_OF_INJURY_VERSION_actualizado_en_df] DEFAULT CURRENT_TIMESTAMP,
    [actualizado_por_id] INT NOT NULL,
    CONSTRAINT [DEGREE_OF_INJURY_VERSION_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[YOKOTEN_RANK] (
    [id] INT NOT NULL IDENTITY(1,1),
    CONSTRAINT [YOKOTEN_RANK_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[YOKOTEN_RANK_VERSION] (
    [id] INT NOT NULL IDENTITY(1,1),
    [yokoten_rank_id] INT NOT NULL,
    [nombre] NVARCHAR(255) NOT NULL,
    [activo] BIT NOT NULL CONSTRAINT [YOKOTEN_RANK_VERSION_activo_df] DEFAULT 1,
    [actualizado_en] DATETIME2 NOT NULL CONSTRAINT [YOKOTEN_RANK_VERSION_actualizado_en_df] DEFAULT CURRENT_TIMESTAMP,
    [actualizado_por_id] INT NOT NULL,
    CONSTRAINT [YOKOTEN_RANK_VERSION_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[EMPLOYMENT_TYPE] (
    [id] INT NOT NULL IDENTITY(1,1),
    CONSTRAINT [EMPLOYMENT_TYPE_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[EMPLOYMENT_TYPE_VERSION] (
    [id] INT NOT NULL IDENTITY(1,1),
    [employment_type_id] INT NOT NULL,
    [nombre] NVARCHAR(255) NOT NULL,
    [activo] BIT NOT NULL CONSTRAINT [EMPLOYMENT_TYPE_VERSION_activo_df] DEFAULT 1,
    [actualizado_en] DATETIME2 NOT NULL CONSTRAINT [EMPLOYMENT_TYPE_VERSION_actualizado_en_df] DEFAULT CURRENT_TIMESTAMP,
    [actualizado_por_id] INT NOT NULL,
    CONSTRAINT [EMPLOYMENT_TYPE_VERSION_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[WORK_FREQUENCY] (
    [id] INT NOT NULL IDENTITY(1,1),
    CONSTRAINT [WORK_FREQUENCY_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[WORK_FREQUENCY_VERSION] (
    [id] INT NOT NULL IDENTITY(1,1),
    [work_frequency_id] INT NOT NULL,
    [nombre] NVARCHAR(255) NOT NULL,
    [activo] BIT NOT NULL CONSTRAINT [WORK_FREQUENCY_VERSION_activo_df] DEFAULT 1,
    [actualizado_en] DATETIME2 NOT NULL CONSTRAINT [WORK_FREQUENCY_VERSION_actualizado_en_df] DEFAULT CURRENT_TIMESTAMP,
    [actualizado_por_id] INT NOT NULL,
    CONSTRAINT [WORK_FREQUENCY_VERSION_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[JOB_TYPE] (
    [id] INT NOT NULL IDENTITY(1,1),
    CONSTRAINT [JOB_TYPE_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[JOB_TYPE_VERSION] (
    [id] INT NOT NULL IDENTITY(1,1),
    [job_type_id] INT NOT NULL,
    [nombre] NVARCHAR(255) NOT NULL,
    [activo] BIT NOT NULL CONSTRAINT [JOB_TYPE_VERSION_activo_df] DEFAULT 1,
    [actualizado_en] DATETIME2 NOT NULL CONSTRAINT [JOB_TYPE_VERSION_actualizado_en_df] DEFAULT CURRENT_TIMESTAMP,
    [actualizado_por_id] INT NOT NULL,
    CONSTRAINT [JOB_TYPE_VERSION_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[CLASIFICACION] (
    [id] INT NOT NULL IDENTITY(1,1),
    CONSTRAINT [CLASIFICACION_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[CLASIFICACION_VERSION] (
    [id] INT NOT NULL IDENTITY(1,1),
    [clasificacion_id] INT NOT NULL,
    [nombre] NVARCHAR(255) NOT NULL,
    [activo] BIT NOT NULL CONSTRAINT [CLASIFICACION_VERSION_activo_df] DEFAULT 1,
    [actualizado_en] DATETIME2 NOT NULL CONSTRAINT [CLASIFICACION_VERSION_actualizado_en_df] DEFAULT CURRENT_TIMESTAMP,
    [actualizado_por_id] INT NOT NULL,
    CONSTRAINT [CLASIFICACION_VERSION_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[PERSONA_EXTERNA] (
    [id] INT NOT NULL IDENTITY(1,1),
    CONSTRAINT [PERSONA_EXTERNA_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[PERSONA_EXTERNA_VERSION] (
    [id] INT NOT NULL IDENTITY(1,1),
    [persona_externa_id] INT NOT NULL,
    [nombre] NVARCHAR(255) NOT NULL,
    [telefono] VARCHAR(50),
    [email] NVARCHAR(255),
    [observaciones] NVARCHAR(max),
    [activo] BIT NOT NULL CONSTRAINT [PERSONA_EXTERNA_VERSION_activo_df] DEFAULT 1,
    [actualizado_en] DATETIME2 NOT NULL CONSTRAINT [PERSONA_EXTERNA_VERSION_actualizado_en_df] DEFAULT CURRENT_TIMESTAMP,
    [actualizado_por_id] INT NOT NULL,
    CONSTRAINT [PERSONA_EXTERNA_VERSION_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[ARCHIVO] (
    [id] INT NOT NULL IDENTITY(1,1),
    [ruta] NVARCHAR(2048) NOT NULL,
    [nombre] NVARCHAR(255) NOT NULL,
    [mime_type] NVARCHAR(255),
    [creado_en] DATETIME2 NOT NULL CONSTRAINT [ARCHIVO_creado_en_df] DEFAULT CURRENT_TIMESTAMP,
    [creado_por_id] INT NOT NULL,
    [eliminado_en] DATETIME2,
    [eliminado_por_id] INT,
    CONSTRAINT [ARCHIVO_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[ACCION] (
    [id] INT NOT NULL IDENTITY(1,1),
    [codigo] VARCHAR(50) NOT NULL,
    CONSTRAINT [ACCION_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [ACCION_codigo_key] UNIQUE NONCLUSTERED ([codigo])
);

-- CreateTable
CREATE TABLE [dbo].[ACCION_SECUENCIA] (
    [anio] INT NOT NULL,
    [ultimo_numero] INT NOT NULL,
    CONSTRAINT [ACCION_SECUENCIA_pkey] PRIMARY KEY CLUSTERED ([anio])
);

-- CreateTable
CREATE TABLE [dbo].[ACCION_VERSION] (
    [id] INT NOT NULL IDENTITY(1,1),
    [accion_id] INT NOT NULL,
    [descripcion] NVARCHAR(max) NOT NULL,
    [actualizado_en] DATETIME2 NOT NULL CONSTRAINT [ACCION_VERSION_actualizado_en_df] DEFAULT CURRENT_TIMESTAMP,
    [actualizado_por_id] INT NOT NULL,
    CONSTRAINT [ACCION_VERSION_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[ACCION_ESTADO] (
    [id] INT NOT NULL IDENTITY(1,1),
    [accion_id] INT NOT NULL,
    [estado] VARCHAR(50) NOT NULL,
    [observaciones] NVARCHAR(max),
    [actualizado_en] DATETIME2 NOT NULL CONSTRAINT [ACCION_ESTADO_actualizado_en_df] DEFAULT CURRENT_TIMESTAMP,
    [actualizado_por_id] INT NOT NULL,
    CONSTRAINT [ACCION_ESTADO_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[_PotentialHarmToQuickObservation] (
    [A] INT NOT NULL,
    [B] INT NOT NULL,
    CONSTRAINT [_PotentialHarmToQuickObservation_AB_unique] UNIQUE NONCLUSTERED ([A],[B])
);

-- CreateTable
CREATE TABLE [dbo].[_PersonalProtectiveEquipmentToRisk] (
    [A] INT NOT NULL,
    [B] INT NOT NULL,
    CONSTRAINT [_PersonalProtectiveEquipmentToRisk_AB_unique] UNIQUE NONCLUSTERED ([A],[B])
);

-- CreateTable
CREATE TABLE [dbo].[_CorporateSafetyProgramToHazard] (
    [A] INT NOT NULL,
    [B] INT NOT NULL,
    CONSTRAINT [_CorporateSafetyProgramToHazard_AB_unique] UNIQUE NONCLUSTERED ([A],[B])
);

-- CreateTable
CREATE TABLE [dbo].[_MeasureToRisk] (
    [A] INT NOT NULL,
    [B] INT NOT NULL,
    CONSTRAINT [_MeasureToRisk_AB_unique] UNIQUE NONCLUSTERED ([A],[B])
);

-- CreateTable
CREATE TABLE [dbo].[_EmployeeToRole] (
    [A] INT NOT NULL,
    [B] INT NOT NULL,
    CONSTRAINT [_EmployeeToRole_AB_unique] UNIQUE NONCLUSTERED ([A],[B])
);

-- CreateTable
CREATE TABLE [dbo].[_IncidentVersionInvolvedEmployees] (
    [A] INT NOT NULL,
    [B] INT NOT NULL,
    CONSTRAINT [_IncidentVersionInvolvedEmployees_AB_unique] UNIQUE NONCLUSTERED ([A],[B])
);

-- CreateTable
CREATE TABLE [dbo].[_IncidentVersionWitnessEmployees] (
    [A] INT NOT NULL,
    [B] INT NOT NULL,
    CONSTRAINT [_IncidentVersionWitnessEmployees_AB_unique] UNIQUE NONCLUSTERED ([A],[B])
);

-- CreateTable
CREATE TABLE [dbo].[_ClassificationToIncidentVersion] (
    [A] INT NOT NULL,
    [B] INT NOT NULL,
    CONSTRAINT [_ClassificationToIncidentVersion_AB_unique] UNIQUE NONCLUSTERED ([A],[B])
);

-- CreateTable
CREATE TABLE [dbo].[_IncidentVersionInvolvedExternalPeople] (
    [A] INT NOT NULL,
    [B] INT NOT NULL,
    CONSTRAINT [_IncidentVersionInvolvedExternalPeople_AB_unique] UNIQUE NONCLUSTERED ([A],[B])
);

-- CreateTable
CREATE TABLE [dbo].[_IncidentVersionWitnessExternalPeople] (
    [A] INT NOT NULL,
    [B] INT NOT NULL,
    CONSTRAINT [_IncidentVersionWitnessExternalPeople_AB_unique] UNIQUE NONCLUSTERED ([A],[B])
);

-- CreateTable
CREATE TABLE [dbo].[_FileToIncidentVersion] (
    [A] INT NOT NULL,
    [B] INT NOT NULL,
    CONSTRAINT [_FileToIncidentVersion_AB_unique] UNIQUE NONCLUSTERED ([A],[B])
);

-- CreateTable
CREATE TABLE [dbo].[_FileToHazard] (
    [A] INT NOT NULL,
    [B] INT NOT NULL,
    CONSTRAINT [_FileToHazard_AB_unique] UNIQUE NONCLUSTERED ([A],[B])
);

-- CreateTable
CREATE TABLE [dbo].[_ActionVersionResponsibles] (
    [A] INT NOT NULL,
    [B] INT NOT NULL,
    CONSTRAINT [_ActionVersionResponsibles_AB_unique] UNIQUE NONCLUSTERED ([A],[B])
);

-- CreateTable
CREATE TABLE [dbo].[_ActionVersionToIncident] (
    [A] INT NOT NULL,
    [B] INT NOT NULL,
    CONSTRAINT [_ActionVersionToIncident_AB_unique] UNIQUE NONCLUSTERED ([A],[B])
);

-- CreateTable
CREATE TABLE [dbo].[_ActionVersionToQuickObservation] (
    [A] INT NOT NULL,
    [B] INT NOT NULL,
    CONSTRAINT [_ActionVersionToQuickObservation_AB_unique] UNIQUE NONCLUSTERED ([A],[B])
);

-- CreateTable
CREATE TABLE [dbo].[_ActionVersionToFile] (
    [A] INT NOT NULL,
    [B] INT NOT NULL,
    CONSTRAINT [_ActionVersionToFile_AB_unique] UNIQUE NONCLUSTERED ([A],[B])
);

-- CreateTable
CREATE TABLE [dbo].[_ActionStateToFile] (
    [A] INT NOT NULL,
    [B] INT NOT NULL,
    CONSTRAINT [_ActionStateToFile_AB_unique] UNIQUE NONCLUSTERED ([A],[B])
);

-- CreateIndex
CREATE NONCLUSTERED INDEX [REVISION_OFICIAL_proceso_id_idx] ON [dbo].[REVISION_OFICIAL]([proceso_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [PROCESO_codigo_fecha_revision_idx] ON [dbo].[PROCESO]([codigo], [fecha_revision]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [SUBPROCESO_codigo_idx] ON [dbo].[SUBPROCESO]([codigo]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [PELIGRO_codigo_idx] ON [dbo].[PELIGRO]([codigo]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [RIESGO_codigo_fecha_revision_idx] ON [dbo].[RIESGO]([codigo], [fecha_revision]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [RIESGO_peligro_id_idx] ON [dbo].[RIESGO]([peligro_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [RIESGO_dano_potencial_id_idx] ON [dbo].[RIESGO]([dano_potencial_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [RIESGO_consecuencia_id_idx] ON [dbo].[RIESGO]([consecuencia_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [DANO_POTENCIAL_VERSION_dano_potencial_id_actualizado_en_id_idx] ON [dbo].[DANO_POTENCIAL_VERSION]([dano_potencial_id], [actualizado_en], [id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [DANO_POTENCIAL_VERSION_actualizado_por_id_idx] ON [dbo].[DANO_POTENCIAL_VERSION]([actualizado_por_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [CONSECUENCIA_LESION_VERSION_consecuencia_lesion_id_actualizado_en_id_idx] ON [dbo].[CONSECUENCIA_LESION_VERSION]([consecuencia_lesion_id], [actualizado_en], [id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [CONSECUENCIA_LESION_VERSION_actualizado_por_id_idx] ON [dbo].[CONSECUENCIA_LESION_VERSION]([actualizado_por_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [ELEMENTO_PROTECCION_PERSONAL_VERSION_elemento_proteccion_personal_id_actualizado_en_id_idx] ON [dbo].[ELEMENTO_PROTECCION_PERSONAL_VERSION]([elemento_proteccion_personal_id], [actualizado_en], [id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [ELEMENTO_PROTECCION_PERSONAL_VERSION_actualizado_por_id_idx] ON [dbo].[ELEMENTO_PROTECCION_PERSONAL_VERSION]([actualizado_por_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [PROGRAMA_CORPORATIVO_SEGURIDAD_VERSION_programa_corporativo_seguridad_id_actualizado_en_id_idx] ON [dbo].[PROGRAMA_CORPORATIVO_SEGURIDAD_VERSION]([programa_corporativo_seguridad_id], [actualizado_en], [id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [PROGRAMA_CORPORATIVO_SEGURIDAD_VERSION_actualizado_por_id_idx] ON [dbo].[PROGRAMA_CORPORATIVO_SEGURIDAD_VERSION]([actualizado_por_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [PROCESO_COMPOSICION_proceso_id_idx] ON [dbo].[PROCESO_COMPOSICION]([proceso_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [PROCESO_COMPOSICION_subproceso_id_idx] ON [dbo].[PROCESO_COMPOSICION]([subproceso_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [PROCESO_COMPOSICION_peligro_id_idx] ON [dbo].[PROCESO_COMPOSICION]([peligro_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [PROCESO_COMPOSICION_riesgo_id_idx] ON [dbo].[PROCESO_COMPOSICION]([riesgo_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [EMPLEADO_legajo_idx] ON [dbo].[EMPLEADO]([legajo]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [EMPLEADO_email_idx] ON [dbo].[EMPLEADO]([email]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [EMPLEADO_supervisor_id_idx] ON [dbo].[EMPLEADO]([supervisor_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [SESION_user_id_idx] ON [dbo].[SESION]([user_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [CUENTA_user_id_idx] ON [dbo].[CUENTA]([user_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [ROL_PERMISO_permiso_modulo_permiso_accion_idx] ON [dbo].[ROL_PERMISO]([permiso_modulo], [permiso_accion]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [INCIDENTE_VERSION_incidente_id_actualizado_en_id_idx] ON [dbo].[INCIDENTE_VERSION]([incidente_id], [actualizado_en], [id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [INCIDENTE_VERSION_titulo_idx] ON [dbo].[INCIDENTE_VERSION]([titulo]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [INCIDENTE_VERSION_actualizado_por_id_idx] ON [dbo].[INCIDENTE_VERSION]([actualizado_por_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [DEPARTAMENTO_VERSION_departamento_id_actualizado_en_id_idx] ON [dbo].[DEPARTAMENTO_VERSION]([departamento_id], [actualizado_en], [id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [DEPARTAMENTO_VERSION_codigo_idx] ON [dbo].[DEPARTAMENTO_VERSION]([codigo]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [DEPARTAMENTO_VERSION_actualizado_por_id_idx] ON [dbo].[DEPARTAMENTO_VERSION]([actualizado_por_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [OBSERVACION_RAPIDA_revisado_por_id_idx] ON [dbo].[OBSERVACION_RAPIDA]([revisado_por_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [OBSERVACION_RAPIDA_departamento_id_idx] ON [dbo].[OBSERVACION_RAPIDA]([departamento_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [SEVERIDAD_VERSION_severidad_id_actualizado_en_id_idx] ON [dbo].[SEVERIDAD_VERSION]([severidad_id], [actualizado_en], [id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [SEVERIDAD_VERSION_codigo_idx] ON [dbo].[SEVERIDAD_VERSION]([codigo]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [SEVERIDAD_VERSION_actualizado_por_id_idx] ON [dbo].[SEVERIDAD_VERSION]([actualizado_por_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [SHOP_AXIS_VERSION_shop_axis_id_actualizado_en_id_idx] ON [dbo].[SHOP_AXIS_VERSION]([shop_axis_id], [actualizado_en], [id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [SHOP_AXIS_VERSION_actualizado_por_id_idx] ON [dbo].[SHOP_AXIS_VERSION]([actualizado_por_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [OPERATION_PROCEDURE_VERSION_operation_procedure_id_actualizado_en_id_idx] ON [dbo].[OPERATION_PROCEDURE_VERSION]([operation_procedure_id], [actualizado_en], [id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [OPERATION_PROCEDURE_VERSION_actualizado_por_id_idx] ON [dbo].[OPERATION_PROCEDURE_VERSION]([actualizado_por_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [WORK_CLASSIFICATION_VERSION_work_classification_id_actualizado_en_id_idx] ON [dbo].[WORK_CLASSIFICATION_VERSION]([work_classification_id], [actualizado_en], [id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [WORK_CLASSIFICATION_VERSION_actualizado_por_id_idx] ON [dbo].[WORK_CLASSIFICATION_VERSION]([actualizado_por_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [DEGREE_OF_INJURY_VERSION_degree_of_injury_id_actualizado_en_id_idx] ON [dbo].[DEGREE_OF_INJURY_VERSION]([degree_of_injury_id], [actualizado_en], [id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [DEGREE_OF_INJURY_VERSION_actualizado_por_id_idx] ON [dbo].[DEGREE_OF_INJURY_VERSION]([actualizado_por_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [YOKOTEN_RANK_VERSION_yokoten_rank_id_actualizado_en_id_idx] ON [dbo].[YOKOTEN_RANK_VERSION]([yokoten_rank_id], [actualizado_en], [id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [YOKOTEN_RANK_VERSION_actualizado_por_id_idx] ON [dbo].[YOKOTEN_RANK_VERSION]([actualizado_por_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [EMPLOYMENT_TYPE_VERSION_employment_type_id_actualizado_en_id_idx] ON [dbo].[EMPLOYMENT_TYPE_VERSION]([employment_type_id], [actualizado_en], [id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [EMPLOYMENT_TYPE_VERSION_actualizado_por_id_idx] ON [dbo].[EMPLOYMENT_TYPE_VERSION]([actualizado_por_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [WORK_FREQUENCY_VERSION_work_frequency_id_actualizado_en_id_idx] ON [dbo].[WORK_FREQUENCY_VERSION]([work_frequency_id], [actualizado_en], [id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [WORK_FREQUENCY_VERSION_actualizado_por_id_idx] ON [dbo].[WORK_FREQUENCY_VERSION]([actualizado_por_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [JOB_TYPE_VERSION_job_type_id_actualizado_en_id_idx] ON [dbo].[JOB_TYPE_VERSION]([job_type_id], [actualizado_en], [id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [JOB_TYPE_VERSION_actualizado_por_id_idx] ON [dbo].[JOB_TYPE_VERSION]([actualizado_por_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [CLASIFICACION_VERSION_clasificacion_id_actualizado_en_id_idx] ON [dbo].[CLASIFICACION_VERSION]([clasificacion_id], [actualizado_en], [id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [CLASIFICACION_VERSION_actualizado_por_id_idx] ON [dbo].[CLASIFICACION_VERSION]([actualizado_por_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [PERSONA_EXTERNA_VERSION_persona_externa_id_actualizado_en_id_idx] ON [dbo].[PERSONA_EXTERNA_VERSION]([persona_externa_id], [actualizado_en], [id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [PERSONA_EXTERNA_VERSION_actualizado_por_id_idx] ON [dbo].[PERSONA_EXTERNA_VERSION]([actualizado_por_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [ACCION_VERSION_accion_id_actualizado_en_id_idx] ON [dbo].[ACCION_VERSION]([accion_id], [actualizado_en], [id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [ACCION_VERSION_actualizado_por_id_idx] ON [dbo].[ACCION_VERSION]([actualizado_por_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [ACCION_ESTADO_accion_id_actualizado_en_id_idx] ON [dbo].[ACCION_ESTADO]([accion_id], [actualizado_en], [id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [ACCION_ESTADO_estado_idx] ON [dbo].[ACCION_ESTADO]([estado]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [ACCION_ESTADO_actualizado_por_id_idx] ON [dbo].[ACCION_ESTADO]([actualizado_por_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [_PotentialHarmToQuickObservation_B_index] ON [dbo].[_PotentialHarmToQuickObservation]([B]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [_PersonalProtectiveEquipmentToRisk_B_index] ON [dbo].[_PersonalProtectiveEquipmentToRisk]([B]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [_CorporateSafetyProgramToHazard_B_index] ON [dbo].[_CorporateSafetyProgramToHazard]([B]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [_MeasureToRisk_B_index] ON [dbo].[_MeasureToRisk]([B]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [_EmployeeToRole_B_index] ON [dbo].[_EmployeeToRole]([B]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [_IncidentVersionInvolvedEmployees_B_index] ON [dbo].[_IncidentVersionInvolvedEmployees]([B]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [_IncidentVersionWitnessEmployees_B_index] ON [dbo].[_IncidentVersionWitnessEmployees]([B]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [_ClassificationToIncidentVersion_B_index] ON [dbo].[_ClassificationToIncidentVersion]([B]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [_IncidentVersionInvolvedExternalPeople_B_index] ON [dbo].[_IncidentVersionInvolvedExternalPeople]([B]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [_IncidentVersionWitnessExternalPeople_B_index] ON [dbo].[_IncidentVersionWitnessExternalPeople]([B]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [_FileToIncidentVersion_B_index] ON [dbo].[_FileToIncidentVersion]([B]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [_FileToHazard_B_index] ON [dbo].[_FileToHazard]([B]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [_ActionVersionResponsibles_B_index] ON [dbo].[_ActionVersionResponsibles]([B]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [_ActionVersionToIncident_B_index] ON [dbo].[_ActionVersionToIncident]([B]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [_ActionVersionToQuickObservation_B_index] ON [dbo].[_ActionVersionToQuickObservation]([B]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [_ActionVersionToFile_B_index] ON [dbo].[_ActionVersionToFile]([B]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [_ActionStateToFile_B_index] ON [dbo].[_ActionStateToFile]([B]);

-- AddForeignKey
ALTER TABLE [dbo].[REVISION_OFICIAL] ADD CONSTRAINT [REVISION_OFICIAL_proceso_id_fkey] FOREIGN KEY ([proceso_id]) REFERENCES [dbo].[PROCESO]([id]) ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[RIESGO] ADD CONSTRAINT [RIESGO_peligro_id_fkey] FOREIGN KEY ([peligro_id]) REFERENCES [dbo].[PELIGRO]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[RIESGO] ADD CONSTRAINT [RIESGO_dano_potencial_id_fkey] FOREIGN KEY ([dano_potencial_id]) REFERENCES [dbo].[DANO_POTENCIAL]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[RIESGO] ADD CONSTRAINT [RIESGO_consecuencia_id_fkey] FOREIGN KEY ([consecuencia_id]) REFERENCES [dbo].[CONSECUENCIA_LESION]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[DANO_POTENCIAL_VERSION] ADD CONSTRAINT [DANO_POTENCIAL_VERSION_dano_potencial_id_fkey] FOREIGN KEY ([dano_potencial_id]) REFERENCES [dbo].[DANO_POTENCIAL]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[DANO_POTENCIAL_VERSION] ADD CONSTRAINT [DANO_POTENCIAL_VERSION_actualizado_por_id_fkey] FOREIGN KEY ([actualizado_por_id]) REFERENCES [dbo].[EMPLEADO]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[CONSECUENCIA_LESION_VERSION] ADD CONSTRAINT [CONSECUENCIA_LESION_VERSION_consecuencia_lesion_id_fkey] FOREIGN KEY ([consecuencia_lesion_id]) REFERENCES [dbo].[CONSECUENCIA_LESION]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[CONSECUENCIA_LESION_VERSION] ADD CONSTRAINT [CONSECUENCIA_LESION_VERSION_actualizado_por_id_fkey] FOREIGN KEY ([actualizado_por_id]) REFERENCES [dbo].[EMPLEADO]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[ELEMENTO_PROTECCION_PERSONAL_VERSION] ADD CONSTRAINT [ELEMENTO_PROTECCION_PERSONAL_VERSION_elemento_proteccion_personal_id_fkey] FOREIGN KEY ([elemento_proteccion_personal_id]) REFERENCES [dbo].[ELEMENTO_PROTECCION_PERSONAL]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[ELEMENTO_PROTECCION_PERSONAL_VERSION] ADD CONSTRAINT [ELEMENTO_PROTECCION_PERSONAL_VERSION_actualizado_por_id_fkey] FOREIGN KEY ([actualizado_por_id]) REFERENCES [dbo].[EMPLEADO]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[PROGRAMA_CORPORATIVO_SEGURIDAD_VERSION] ADD CONSTRAINT [PROGRAMA_CORPORATIVO_SEGURIDAD_VERSION_programa_corporativo_seguridad_id_fkey] FOREIGN KEY ([programa_corporativo_seguridad_id]) REFERENCES [dbo].[PROGRAMA_CORPORATIVO_SEGURIDAD]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[PROGRAMA_CORPORATIVO_SEGURIDAD_VERSION] ADD CONSTRAINT [PROGRAMA_CORPORATIVO_SEGURIDAD_VERSION_actualizado_por_id_fkey] FOREIGN KEY ([actualizado_por_id]) REFERENCES [dbo].[EMPLEADO]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[PROCESO_COMPOSICION] ADD CONSTRAINT [PROCESO_COMPOSICION_proceso_id_fkey] FOREIGN KEY ([proceso_id]) REFERENCES [dbo].[PROCESO]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[PROCESO_COMPOSICION] ADD CONSTRAINT [PROCESO_COMPOSICION_subproceso_id_fkey] FOREIGN KEY ([subproceso_id]) REFERENCES [dbo].[SUBPROCESO]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[PROCESO_COMPOSICION] ADD CONSTRAINT [PROCESO_COMPOSICION_peligro_id_fkey] FOREIGN KEY ([peligro_id]) REFERENCES [dbo].[PELIGRO]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[PROCESO_COMPOSICION] ADD CONSTRAINT [PROCESO_COMPOSICION_riesgo_id_fkey] FOREIGN KEY ([riesgo_id]) REFERENCES [dbo].[RIESGO]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[EMPLEADO] ADD CONSTRAINT [EMPLEADO_supervisor_id_fkey] FOREIGN KEY ([supervisor_id]) REFERENCES [dbo].[EMPLEADO]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[SESION] ADD CONSTRAINT [SESION_user_id_fkey] FOREIGN KEY ([user_id]) REFERENCES [dbo].[EMPLEADO]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[CUENTA] ADD CONSTRAINT [CUENTA_user_id_fkey] FOREIGN KEY ([user_id]) REFERENCES [dbo].[EMPLEADO]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[ROL_PERMISO] ADD CONSTRAINT [ROL_PERMISO_rol_id_fkey] FOREIGN KEY ([rol_id]) REFERENCES [dbo].[ROL]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[ROL_PERMISO] ADD CONSTRAINT [ROL_PERMISO_permiso_modulo_permiso_accion_fkey] FOREIGN KEY ([permiso_modulo], [permiso_accion]) REFERENCES [dbo].[PERMISO]([modulo],[accion]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[INCIDENTE_VERSION] ADD CONSTRAINT [INCIDENTE_VERSION_incidente_id_fkey] FOREIGN KEY ([incidente_id]) REFERENCES [dbo].[INCIDENTE]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[INCIDENTE_VERSION] ADD CONSTRAINT [INCIDENTE_VERSION_departamento_id_fkey] FOREIGN KEY ([departamento_id]) REFERENCES [dbo].[DEPARTAMENTO]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[INCIDENTE_VERSION] ADD CONSTRAINT [INCIDENTE_VERSION_gerente_responsable_id_fkey] FOREIGN KEY ([gerente_responsable_id]) REFERENCES [dbo].[EMPLEADO]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[INCIDENTE_VERSION] ADD CONSTRAINT [INCIDENTE_VERSION_shop_axis_id_fkey] FOREIGN KEY ([shop_axis_id]) REFERENCES [dbo].[SHOP_AXIS]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[INCIDENTE_VERSION] ADD CONSTRAINT [INCIDENTE_VERSION_operation_procedure_id_fkey] FOREIGN KEY ([operation_procedure_id]) REFERENCES [dbo].[OPERATION_PROCEDURE]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[INCIDENTE_VERSION] ADD CONSTRAINT [INCIDENTE_VERSION_work_classification_id_fkey] FOREIGN KEY ([work_classification_id]) REFERENCES [dbo].[WORK_CLASSIFICATION]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[INCIDENTE_VERSION] ADD CONSTRAINT [INCIDENTE_VERSION_degree_of_injury_id_fkey] FOREIGN KEY ([degree_of_injury_id]) REFERENCES [dbo].[DEGREE_OF_INJURY]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[INCIDENTE_VERSION] ADD CONSTRAINT [INCIDENTE_VERSION_yokoten_rank_id_fkey] FOREIGN KEY ([yokoten_rank_id]) REFERENCES [dbo].[YOKOTEN_RANK]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[INCIDENTE_VERSION] ADD CONSTRAINT [INCIDENTE_VERSION_employment_type_id_fkey] FOREIGN KEY ([employment_type_id]) REFERENCES [dbo].[EMPLOYMENT_TYPE]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[INCIDENTE_VERSION] ADD CONSTRAINT [INCIDENTE_VERSION_work_frequency_id_fkey] FOREIGN KEY ([work_frequency_id]) REFERENCES [dbo].[WORK_FREQUENCY]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[INCIDENTE_VERSION] ADD CONSTRAINT [INCIDENTE_VERSION_job_type_id_fkey] FOREIGN KEY ([job_type_id]) REFERENCES [dbo].[JOB_TYPE]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[INCIDENTE_VERSION] ADD CONSTRAINT [INCIDENTE_VERSION_severidad_id_fkey] FOREIGN KEY ([severidad_id]) REFERENCES [dbo].[SEVERIDAD]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[INCIDENTE_VERSION] ADD CONSTRAINT [INCIDENTE_VERSION_actualizado_por_id_fkey] FOREIGN KEY ([actualizado_por_id]) REFERENCES [dbo].[EMPLEADO]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[DEPARTAMENTO_VERSION] ADD CONSTRAINT [DEPARTAMENTO_VERSION_departamento_id_fkey] FOREIGN KEY ([departamento_id]) REFERENCES [dbo].[DEPARTAMENTO]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[DEPARTAMENTO_VERSION] ADD CONSTRAINT [DEPARTAMENTO_VERSION_actualizado_por_id_fkey] FOREIGN KEY ([actualizado_por_id]) REFERENCES [dbo].[EMPLEADO]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[OBSERVACION_RAPIDA] ADD CONSTRAINT [OBSERVACION_RAPIDA_creado_por_id_fkey] FOREIGN KEY ([creado_por_id]) REFERENCES [dbo].[EMPLEADO]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[OBSERVACION_RAPIDA] ADD CONSTRAINT [OBSERVACION_RAPIDA_revisado_por_id_fkey] FOREIGN KEY ([revisado_por_id]) REFERENCES [dbo].[EMPLEADO]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[OBSERVACION_RAPIDA] ADD CONSTRAINT [OBSERVACION_RAPIDA_eliminado_por_id_fkey] FOREIGN KEY ([eliminado_por_id]) REFERENCES [dbo].[EMPLEADO]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[OBSERVACION_RAPIDA] ADD CONSTRAINT [OBSERVACION_RAPIDA_departamento_id_fkey] FOREIGN KEY ([departamento_id]) REFERENCES [dbo].[DEPARTAMENTO]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[SEVERIDAD_VERSION] ADD CONSTRAINT [SEVERIDAD_VERSION_severidad_id_fkey] FOREIGN KEY ([severidad_id]) REFERENCES [dbo].[SEVERIDAD]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[SEVERIDAD_VERSION] ADD CONSTRAINT [SEVERIDAD_VERSION_actualizado_por_id_fkey] FOREIGN KEY ([actualizado_por_id]) REFERENCES [dbo].[EMPLEADO]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[SHOP_AXIS_VERSION] ADD CONSTRAINT [SHOP_AXIS_VERSION_shop_axis_id_fkey] FOREIGN KEY ([shop_axis_id]) REFERENCES [dbo].[SHOP_AXIS]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[SHOP_AXIS_VERSION] ADD CONSTRAINT [SHOP_AXIS_VERSION_actualizado_por_id_fkey] FOREIGN KEY ([actualizado_por_id]) REFERENCES [dbo].[EMPLEADO]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[OPERATION_PROCEDURE_VERSION] ADD CONSTRAINT [OPERATION_PROCEDURE_VERSION_operation_procedure_id_fkey] FOREIGN KEY ([operation_procedure_id]) REFERENCES [dbo].[OPERATION_PROCEDURE]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[OPERATION_PROCEDURE_VERSION] ADD CONSTRAINT [OPERATION_PROCEDURE_VERSION_actualizado_por_id_fkey] FOREIGN KEY ([actualizado_por_id]) REFERENCES [dbo].[EMPLEADO]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[WORK_CLASSIFICATION_VERSION] ADD CONSTRAINT [WORK_CLASSIFICATION_VERSION_work_classification_id_fkey] FOREIGN KEY ([work_classification_id]) REFERENCES [dbo].[WORK_CLASSIFICATION]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[WORK_CLASSIFICATION_VERSION] ADD CONSTRAINT [WORK_CLASSIFICATION_VERSION_actualizado_por_id_fkey] FOREIGN KEY ([actualizado_por_id]) REFERENCES [dbo].[EMPLEADO]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[DEGREE_OF_INJURY_VERSION] ADD CONSTRAINT [DEGREE_OF_INJURY_VERSION_degree_of_injury_id_fkey] FOREIGN KEY ([degree_of_injury_id]) REFERENCES [dbo].[DEGREE_OF_INJURY]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[DEGREE_OF_INJURY_VERSION] ADD CONSTRAINT [DEGREE_OF_INJURY_VERSION_actualizado_por_id_fkey] FOREIGN KEY ([actualizado_por_id]) REFERENCES [dbo].[EMPLEADO]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[YOKOTEN_RANK_VERSION] ADD CONSTRAINT [YOKOTEN_RANK_VERSION_yokoten_rank_id_fkey] FOREIGN KEY ([yokoten_rank_id]) REFERENCES [dbo].[YOKOTEN_RANK]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[YOKOTEN_RANK_VERSION] ADD CONSTRAINT [YOKOTEN_RANK_VERSION_actualizado_por_id_fkey] FOREIGN KEY ([actualizado_por_id]) REFERENCES [dbo].[EMPLEADO]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[EMPLOYMENT_TYPE_VERSION] ADD CONSTRAINT [EMPLOYMENT_TYPE_VERSION_employment_type_id_fkey] FOREIGN KEY ([employment_type_id]) REFERENCES [dbo].[EMPLOYMENT_TYPE]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[EMPLOYMENT_TYPE_VERSION] ADD CONSTRAINT [EMPLOYMENT_TYPE_VERSION_actualizado_por_id_fkey] FOREIGN KEY ([actualizado_por_id]) REFERENCES [dbo].[EMPLEADO]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[WORK_FREQUENCY_VERSION] ADD CONSTRAINT [WORK_FREQUENCY_VERSION_work_frequency_id_fkey] FOREIGN KEY ([work_frequency_id]) REFERENCES [dbo].[WORK_FREQUENCY]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[WORK_FREQUENCY_VERSION] ADD CONSTRAINT [WORK_FREQUENCY_VERSION_actualizado_por_id_fkey] FOREIGN KEY ([actualizado_por_id]) REFERENCES [dbo].[EMPLEADO]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[JOB_TYPE_VERSION] ADD CONSTRAINT [JOB_TYPE_VERSION_job_type_id_fkey] FOREIGN KEY ([job_type_id]) REFERENCES [dbo].[JOB_TYPE]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[JOB_TYPE_VERSION] ADD CONSTRAINT [JOB_TYPE_VERSION_actualizado_por_id_fkey] FOREIGN KEY ([actualizado_por_id]) REFERENCES [dbo].[EMPLEADO]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[CLASIFICACION_VERSION] ADD CONSTRAINT [CLASIFICACION_VERSION_clasificacion_id_fkey] FOREIGN KEY ([clasificacion_id]) REFERENCES [dbo].[CLASIFICACION]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[CLASIFICACION_VERSION] ADD CONSTRAINT [CLASIFICACION_VERSION_actualizado_por_id_fkey] FOREIGN KEY ([actualizado_por_id]) REFERENCES [dbo].[EMPLEADO]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[PERSONA_EXTERNA_VERSION] ADD CONSTRAINT [PERSONA_EXTERNA_VERSION_persona_externa_id_fkey] FOREIGN KEY ([persona_externa_id]) REFERENCES [dbo].[PERSONA_EXTERNA]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[PERSONA_EXTERNA_VERSION] ADD CONSTRAINT [PERSONA_EXTERNA_VERSION_actualizado_por_id_fkey] FOREIGN KEY ([actualizado_por_id]) REFERENCES [dbo].[EMPLEADO]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[ARCHIVO] ADD CONSTRAINT [ARCHIVO_creado_por_id_fkey] FOREIGN KEY ([creado_por_id]) REFERENCES [dbo].[EMPLEADO]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[ARCHIVO] ADD CONSTRAINT [ARCHIVO_eliminado_por_id_fkey] FOREIGN KEY ([eliminado_por_id]) REFERENCES [dbo].[EMPLEADO]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[ACCION_VERSION] ADD CONSTRAINT [ACCION_VERSION_accion_id_fkey] FOREIGN KEY ([accion_id]) REFERENCES [dbo].[ACCION]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[ACCION_VERSION] ADD CONSTRAINT [ACCION_VERSION_actualizado_por_id_fkey] FOREIGN KEY ([actualizado_por_id]) REFERENCES [dbo].[EMPLEADO]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[ACCION_ESTADO] ADD CONSTRAINT [ACCION_ESTADO_accion_id_fkey] FOREIGN KEY ([accion_id]) REFERENCES [dbo].[ACCION]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[ACCION_ESTADO] ADD CONSTRAINT [ACCION_ESTADO_actualizado_por_id_fkey] FOREIGN KEY ([actualizado_por_id]) REFERENCES [dbo].[EMPLEADO]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[_PotentialHarmToQuickObservation] ADD CONSTRAINT [_PotentialHarmToQuickObservation_A_fkey] FOREIGN KEY ([A]) REFERENCES [dbo].[DANO_POTENCIAL]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[_PotentialHarmToQuickObservation] ADD CONSTRAINT [_PotentialHarmToQuickObservation_B_fkey] FOREIGN KEY ([B]) REFERENCES [dbo].[OBSERVACION_RAPIDA]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[_PersonalProtectiveEquipmentToRisk] ADD CONSTRAINT [_PersonalProtectiveEquipmentToRisk_A_fkey] FOREIGN KEY ([A]) REFERENCES [dbo].[ELEMENTO_PROTECCION_PERSONAL]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[_PersonalProtectiveEquipmentToRisk] ADD CONSTRAINT [_PersonalProtectiveEquipmentToRisk_B_fkey] FOREIGN KEY ([B]) REFERENCES [dbo].[RIESGO]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[_CorporateSafetyProgramToHazard] ADD CONSTRAINT [_CorporateSafetyProgramToHazard_A_fkey] FOREIGN KEY ([A]) REFERENCES [dbo].[PROGRAMA_CORPORATIVO_SEGURIDAD]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[_CorporateSafetyProgramToHazard] ADD CONSTRAINT [_CorporateSafetyProgramToHazard_B_fkey] FOREIGN KEY ([B]) REFERENCES [dbo].[PELIGRO]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[_MeasureToRisk] ADD CONSTRAINT [_MeasureToRisk_A_fkey] FOREIGN KEY ([A]) REFERENCES [dbo].[MEDIDA]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[_MeasureToRisk] ADD CONSTRAINT [_MeasureToRisk_B_fkey] FOREIGN KEY ([B]) REFERENCES [dbo].[RIESGO]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[_EmployeeToRole] ADD CONSTRAINT [_EmployeeToRole_A_fkey] FOREIGN KEY ([A]) REFERENCES [dbo].[EMPLEADO]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[_EmployeeToRole] ADD CONSTRAINT [_EmployeeToRole_B_fkey] FOREIGN KEY ([B]) REFERENCES [dbo].[ROL]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[_IncidentVersionInvolvedEmployees] ADD CONSTRAINT [_IncidentVersionInvolvedEmployees_A_fkey] FOREIGN KEY ([A]) REFERENCES [dbo].[EMPLEADO]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[_IncidentVersionInvolvedEmployees] ADD CONSTRAINT [_IncidentVersionInvolvedEmployees_B_fkey] FOREIGN KEY ([B]) REFERENCES [dbo].[INCIDENTE_VERSION]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[_IncidentVersionWitnessEmployees] ADD CONSTRAINT [_IncidentVersionWitnessEmployees_A_fkey] FOREIGN KEY ([A]) REFERENCES [dbo].[EMPLEADO]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[_IncidentVersionWitnessEmployees] ADD CONSTRAINT [_IncidentVersionWitnessEmployees_B_fkey] FOREIGN KEY ([B]) REFERENCES [dbo].[INCIDENTE_VERSION]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[_ClassificationToIncidentVersion] ADD CONSTRAINT [_ClassificationToIncidentVersion_A_fkey] FOREIGN KEY ([A]) REFERENCES [dbo].[CLASIFICACION]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[_ClassificationToIncidentVersion] ADD CONSTRAINT [_ClassificationToIncidentVersion_B_fkey] FOREIGN KEY ([B]) REFERENCES [dbo].[INCIDENTE_VERSION]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[_IncidentVersionInvolvedExternalPeople] ADD CONSTRAINT [_IncidentVersionInvolvedExternalPeople_A_fkey] FOREIGN KEY ([A]) REFERENCES [dbo].[PERSONA_EXTERNA]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[_IncidentVersionInvolvedExternalPeople] ADD CONSTRAINT [_IncidentVersionInvolvedExternalPeople_B_fkey] FOREIGN KEY ([B]) REFERENCES [dbo].[INCIDENTE_VERSION]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[_IncidentVersionWitnessExternalPeople] ADD CONSTRAINT [_IncidentVersionWitnessExternalPeople_A_fkey] FOREIGN KEY ([A]) REFERENCES [dbo].[PERSONA_EXTERNA]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[_IncidentVersionWitnessExternalPeople] ADD CONSTRAINT [_IncidentVersionWitnessExternalPeople_B_fkey] FOREIGN KEY ([B]) REFERENCES [dbo].[INCIDENTE_VERSION]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[_FileToIncidentVersion] ADD CONSTRAINT [_FileToIncidentVersion_A_fkey] FOREIGN KEY ([A]) REFERENCES [dbo].[ARCHIVO]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[_FileToIncidentVersion] ADD CONSTRAINT [_FileToIncidentVersion_B_fkey] FOREIGN KEY ([B]) REFERENCES [dbo].[INCIDENTE_VERSION]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[_FileToHazard] ADD CONSTRAINT [_FileToHazard_A_fkey] FOREIGN KEY ([A]) REFERENCES [dbo].[ARCHIVO]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[_FileToHazard] ADD CONSTRAINT [_FileToHazard_B_fkey] FOREIGN KEY ([B]) REFERENCES [dbo].[PELIGRO]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[_ActionVersionResponsibles] ADD CONSTRAINT [_ActionVersionResponsibles_A_fkey] FOREIGN KEY ([A]) REFERENCES [dbo].[ACCION_VERSION]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[_ActionVersionResponsibles] ADD CONSTRAINT [_ActionVersionResponsibles_B_fkey] FOREIGN KEY ([B]) REFERENCES [dbo].[EMPLEADO]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[_ActionVersionToIncident] ADD CONSTRAINT [_ActionVersionToIncident_A_fkey] FOREIGN KEY ([A]) REFERENCES [dbo].[ACCION_VERSION]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[_ActionVersionToIncident] ADD CONSTRAINT [_ActionVersionToIncident_B_fkey] FOREIGN KEY ([B]) REFERENCES [dbo].[INCIDENTE]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[_ActionVersionToQuickObservation] ADD CONSTRAINT [_ActionVersionToQuickObservation_A_fkey] FOREIGN KEY ([A]) REFERENCES [dbo].[ACCION_VERSION]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[_ActionVersionToQuickObservation] ADD CONSTRAINT [_ActionVersionToQuickObservation_B_fkey] FOREIGN KEY ([B]) REFERENCES [dbo].[OBSERVACION_RAPIDA]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[_ActionVersionToFile] ADD CONSTRAINT [_ActionVersionToFile_A_fkey] FOREIGN KEY ([A]) REFERENCES [dbo].[ACCION_VERSION]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[_ActionVersionToFile] ADD CONSTRAINT [_ActionVersionToFile_B_fkey] FOREIGN KEY ([B]) REFERENCES [dbo].[ARCHIVO]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[_ActionStateToFile] ADD CONSTRAINT [_ActionStateToFile_A_fkey] FOREIGN KEY ([A]) REFERENCES [dbo].[ACCION_ESTADO]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[_ActionStateToFile] ADD CONSTRAINT [_ActionStateToFile_B_fkey] FOREIGN KEY ([B]) REFERENCES [dbo].[ARCHIVO]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

COMMIT TRAN;

END TRY
BEGIN CATCH

IF @@TRANCOUNT > 0
BEGIN
    ROLLBACK TRAN;
END;
THROW

END CATCH
