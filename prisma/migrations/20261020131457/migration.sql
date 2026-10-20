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
    [descripcion] NVARCHAR(max),
    CONSTRAINT [SUBPROCESO_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[PELIGRO] (
    [id] INT NOT NULL IDENTITY(1,1),
    [codigo] VARCHAR(50) NOT NULL,
    [nombre] NVARCHAR(255) NOT NULL,
    [descripcion] NVARCHAR(max),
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
    [descripcion] NVARCHAR(max),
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

COMMIT TRAN;

END TRY
BEGIN CATCH

IF @@TRANCOUNT > 0
BEGIN
    ROLLBACK TRAN;
END;
THROW

END CATCH
