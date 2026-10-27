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
    [descripcion] NVARCHAR(255) NOT NULL,
    CONSTRAINT [DANO_POTENCIAL_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[CONSECUENCIA_LESION] (
    [id] INT NOT NULL IDENTITY(1,1),
    [descripcion] NVARCHAR(255) NOT NULL,
    CONSTRAINT [CONSECUENCIA_LESION_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[ELEMENTO_PROTECCION_PERSONAL] (
    [id] INT NOT NULL IDENTITY(1,1),
    [nombre] NVARCHAR(255) NOT NULL,
    CONSTRAINT [ELEMENTO_PROTECCION_PERSONAL_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[PROGRAMA_CORPORATIVO_SEGURIDAD] (
    [id] INT NOT NULL IDENTITY(1,1),
    [codigo] INT NOT NULL,
    [nombre] NVARCHAR(255) NOT NULL,
    CONSTRAINT [PROGRAMA_CORPORATIVO_SEGURIDAD_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[IMAGEN] (
    [id] INT NOT NULL IDENTITY(1,1),
    [src] VARCHAR(2048) NOT NULL,
    [alt] NVARCHAR(255),
    CONSTRAINT [IMAGEN_pkey] PRIMARY KEY CLUSTERED ([id])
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
CREATE TABLE [dbo].[RIESGO_EPP] (
    [riesgo_id] INT NOT NULL,
    [epp_id] INT NOT NULL,
    CONSTRAINT [RIESGO_EPP_pkey] PRIMARY KEY CLUSTERED ([riesgo_id],[epp_id])
);

-- CreateTable
CREATE TABLE [dbo].[PELIGRO_PROGRAMA_SEGURIDAD] (
    [peligro_id] INT NOT NULL,
    [programa_id] INT NOT NULL,
    CONSTRAINT [PELIGRO_PROGRAMA_SEGURIDAD_pkey] PRIMARY KEY CLUSTERED ([peligro_id],[programa_id])
);

-- CreateTable
CREATE TABLE [dbo].[PELIGRO_IMAGEN] (
    [peligro_id] INT NOT NULL,
    [imagen_id] INT NOT NULL,
    CONSTRAINT [PELIGRO_IMAGEN_pkey] PRIMARY KEY CLUSTERED ([peligro_id],[imagen_id])
);

-- CreateTable
CREATE TABLE [dbo].[RIESGO_MEDIDA] (
    [riesgo_id] INT NOT NULL,
    [medida_id] INT NOT NULL,
    CONSTRAINT [RIESGO_MEDIDA_pkey] PRIMARY KEY CLUSTERED ([riesgo_id],[medida_id])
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
    [status_ocupacion] VARCHAR(50) NOT NULL CONSTRAINT [EMPLEADO_status_ocupacion_df] DEFAULT 'Activo',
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
CREATE TABLE [dbo].[EMPLEADO_ROL] (
    [empleado_id] INT NOT NULL,
    [rol_id] INT NOT NULL,
    CONSTRAINT [EMPLEADO_ROL_pkey] PRIMARY KEY CLUSTERED ([empleado_id],[rol_id])
);

-- CreateTable
CREATE TABLE [dbo].[ROL_PERMISO] (
    [rol_id] INT NOT NULL,
    [permiso_modulo] VARCHAR(50) NOT NULL,
    [permiso_accion] VARCHAR(50) NOT NULL,
    CONSTRAINT [ROL_PERMISO_pkey] PRIMARY KEY CLUSTERED ([rol_id],[permiso_modulo],[permiso_accion])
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
CREATE NONCLUSTERED INDEX [PROCESO_COMPOSICION_proceso_id_idx] ON [dbo].[PROCESO_COMPOSICION]([proceso_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [PROCESO_COMPOSICION_subproceso_id_idx] ON [dbo].[PROCESO_COMPOSICION]([subproceso_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [PROCESO_COMPOSICION_peligro_id_idx] ON [dbo].[PROCESO_COMPOSICION]([peligro_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [PROCESO_COMPOSICION_riesgo_id_idx] ON [dbo].[PROCESO_COMPOSICION]([riesgo_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [RIESGO_EPP_epp_id_idx] ON [dbo].[RIESGO_EPP]([epp_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [PELIGRO_PROGRAMA_SEGURIDAD_programa_id_idx] ON [dbo].[PELIGRO_PROGRAMA_SEGURIDAD]([programa_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [PELIGRO_IMAGEN_imagen_id_idx] ON [dbo].[PELIGRO_IMAGEN]([imagen_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [RIESGO_MEDIDA_medida_id_idx] ON [dbo].[RIESGO_MEDIDA]([medida_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [EMPLEADO_legajo_idx] ON [dbo].[EMPLEADO]([legajo]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [EMPLEADO_email_idx] ON [dbo].[EMPLEADO]([email]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [SESION_user_id_idx] ON [dbo].[SESION]([user_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [CUENTA_user_id_idx] ON [dbo].[CUENTA]([user_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [EMPLEADO_ROL_rol_id_idx] ON [dbo].[EMPLEADO_ROL]([rol_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [ROL_PERMISO_permiso_modulo_permiso_accion_idx] ON [dbo].[ROL_PERMISO]([permiso_modulo], [permiso_accion]);

-- AddForeignKey
ALTER TABLE [dbo].[REVISION_OFICIAL] ADD CONSTRAINT [REVISION_OFICIAL_proceso_id_fkey] FOREIGN KEY ([proceso_id]) REFERENCES [dbo].[PROCESO]([id]) ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[RIESGO] ADD CONSTRAINT [RIESGO_peligro_id_fkey] FOREIGN KEY ([peligro_id]) REFERENCES [dbo].[PELIGRO]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[RIESGO] ADD CONSTRAINT [RIESGO_dano_potencial_id_fkey] FOREIGN KEY ([dano_potencial_id]) REFERENCES [dbo].[DANO_POTENCIAL]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[RIESGO] ADD CONSTRAINT [RIESGO_consecuencia_id_fkey] FOREIGN KEY ([consecuencia_id]) REFERENCES [dbo].[CONSECUENCIA_LESION]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[PROCESO_COMPOSICION] ADD CONSTRAINT [PROCESO_COMPOSICION_proceso_id_fkey] FOREIGN KEY ([proceso_id]) REFERENCES [dbo].[PROCESO]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[PROCESO_COMPOSICION] ADD CONSTRAINT [PROCESO_COMPOSICION_subproceso_id_fkey] FOREIGN KEY ([subproceso_id]) REFERENCES [dbo].[SUBPROCESO]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[PROCESO_COMPOSICION] ADD CONSTRAINT [PROCESO_COMPOSICION_peligro_id_fkey] FOREIGN KEY ([peligro_id]) REFERENCES [dbo].[PELIGRO]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[PROCESO_COMPOSICION] ADD CONSTRAINT [PROCESO_COMPOSICION_riesgo_id_fkey] FOREIGN KEY ([riesgo_id]) REFERENCES [dbo].[RIESGO]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[RIESGO_EPP] ADD CONSTRAINT [RIESGO_EPP_riesgo_id_fkey] FOREIGN KEY ([riesgo_id]) REFERENCES [dbo].[RIESGO]([id]) ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[RIESGO_EPP] ADD CONSTRAINT [RIESGO_EPP_epp_id_fkey] FOREIGN KEY ([epp_id]) REFERENCES [dbo].[ELEMENTO_PROTECCION_PERSONAL]([id]) ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[PELIGRO_PROGRAMA_SEGURIDAD] ADD CONSTRAINT [PELIGRO_PROGRAMA_SEGURIDAD_peligro_id_fkey] FOREIGN KEY ([peligro_id]) REFERENCES [dbo].[PELIGRO]([id]) ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[PELIGRO_PROGRAMA_SEGURIDAD] ADD CONSTRAINT [PELIGRO_PROGRAMA_SEGURIDAD_programa_id_fkey] FOREIGN KEY ([programa_id]) REFERENCES [dbo].[PROGRAMA_CORPORATIVO_SEGURIDAD]([id]) ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[PELIGRO_IMAGEN] ADD CONSTRAINT [PELIGRO_IMAGEN_peligro_id_fkey] FOREIGN KEY ([peligro_id]) REFERENCES [dbo].[PELIGRO]([id]) ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[PELIGRO_IMAGEN] ADD CONSTRAINT [PELIGRO_IMAGEN_imagen_id_fkey] FOREIGN KEY ([imagen_id]) REFERENCES [dbo].[IMAGEN]([id]) ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[RIESGO_MEDIDA] ADD CONSTRAINT [RIESGO_MEDIDA_riesgo_id_fkey] FOREIGN KEY ([riesgo_id]) REFERENCES [dbo].[RIESGO]([id]) ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[RIESGO_MEDIDA] ADD CONSTRAINT [RIESGO_MEDIDA_medida_id_fkey] FOREIGN KEY ([medida_id]) REFERENCES [dbo].[MEDIDA]([id]) ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[SESION] ADD CONSTRAINT [SESION_user_id_fkey] FOREIGN KEY ([user_id]) REFERENCES [dbo].[EMPLEADO]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[CUENTA] ADD CONSTRAINT [CUENTA_user_id_fkey] FOREIGN KEY ([user_id]) REFERENCES [dbo].[EMPLEADO]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[EMPLEADO_ROL] ADD CONSTRAINT [EMPLEADO_ROL_empleado_id_fkey] FOREIGN KEY ([empleado_id]) REFERENCES [dbo].[EMPLEADO]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[EMPLEADO_ROL] ADD CONSTRAINT [EMPLEADO_ROL_rol_id_fkey] FOREIGN KEY ([rol_id]) REFERENCES [dbo].[ROL]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[ROL_PERMISO] ADD CONSTRAINT [ROL_PERMISO_rol_id_fkey] FOREIGN KEY ([rol_id]) REFERENCES [dbo].[ROL]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[ROL_PERMISO] ADD CONSTRAINT [ROL_PERMISO_permiso_modulo_permiso_accion_fkey] FOREIGN KEY ([permiso_modulo], [permiso_accion]) REFERENCES [dbo].[PERMISO]([modulo],[accion]) ON DELETE CASCADE ON UPDATE CASCADE;

COMMIT TRAN;

END TRY
BEGIN CATCH

IF @@TRANCOUNT > 0
BEGIN
    ROLLBACK TRAN;
END;
THROW

END CATCH
