import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

async function main() {
  console.log("Iniciando seed de datos...");

  // 1. Empleados
  const creator = await auth.api.signUpEmail({
    body: {
      name: "John Doe",
      email: "john.doe@kikenzero.com",
      username: "12345678",
      password: "12345678",
      position: "Supervisor HSE",
      organizationalUnit: "Seguridad e Higiene",
    },
  });

  const manager = await auth.api.signUpEmail({
    body: {
      name: "Carlos Gómez",
      email: "carlos.gomez@kikenzero.com",
      username: "87654321",
      password: "87654321",
      position: "Gerente de Planta",
      organizationalUnit: "Dirección de Operaciones",
    },
  });

  // 2. Severidades
  const severityCritical = await prisma.severity.upsert({
    where: { code: "S1" },
    update: { name: "Severidad 1 - Crítica" },
    create: { code: "S1", name: "Severidad 1 - Crítica" },
  });

  const severityMajor = await prisma.severity.upsert({
    where: { code: "S2" },
    update: { name: "Severidad 2 - Grave" },
    create: { code: "S2", name: "Severidad 2 - Grave" },
  });

  const severityModerate = await prisma.severity.upsert({
    where: { code: "S3" },
    update: { name: "Severidad 3 - Moderada" },
    create: { code: "S3", name: "Severidad 3 - Moderada" },
  });

  const severityMinor = await prisma.severity.upsert({
    where: { code: "S4" },
    update: { name: "Severidad 4 - Leve" },
    create: { code: "S4", name: "Severidad 4 - Leve" },
  });

  // 3. Ejes de Taller (Shop Axis)
  const shopAssembly = await prisma.shopAxis.create({ data: { name: "Línea de Ensamble" } });

  const shopStamping = await prisma.shopAxis.create({ data: { name: "Estampado y Prensas" } });

  const shopWelding = await prisma.shopAxis.create({ data: { name: "Soldadura y Carrocería" } });

  const shopPainting = await prisma.shopAxis.create({ data: { name: "Pintura" } });

  const shopLogistics = await prisma.shopAxis.create({ data: { name: "Logística y Almacén" } });

  // 4. Procedimientos de Operación
  const procStandard = await prisma.operationProcedure.create({
    data: { name: "Operación Estándar (SOP)" },
  });

  const procNonStandard = await prisma.operationProcedure.create({
    data: { name: "Operación No Estándar" },
  });

  const procPreventive = await prisma.operationProcedure.create({
    data: { name: "Mantenimiento Preventivo" },
  });

  const procCorrective = await prisma.operationProcedure.create({
    data: { name: "Mantenimiento Correctivo" },
  });

  // 5. Clasificaciones de Trabajo
  const workRoutine = await prisma.workClassification.create({
    data: { name: "Trabajo de Rutina" },
  });

  const workNonRoutine = await prisma.workClassification.create({
    data: { name: "Trabajo No Rutinario" },
  });

  const workSetup = await prisma.workClassification.create({
    data: { name: "Puesta a Punto" },
  });

  const workCleaning = await prisma.workClassification.create({
    data: { name: "Limpieza y Despeje" },
  });

  // 6. Grados de Lesión
  const injuryNone = await prisma.degreeOfInjury.create({
    data: { name: "Sin Lesión (Casi Accidente)" },
  });

  const injuryFirstAid = await prisma.degreeOfInjury.create({
    data: { name: "Primeros Auxilios" },
  });

  const injuryMedical = await prisma.degreeOfInjury.create({
    data: { name: "Tratamiento Médico Sin Días Perdidos" },
  });

  const injuryLostTime = await prisma.degreeOfInjury.create({
    data: { name: "Con Días Perdidos (LTI)" },
  });

  // 7. Rangos Yokoten
  const yokotenPlant = await prisma.yokotenRank.create({
    data: { name: "Rango A - Planta Completa" },
  });

  const yokotenProcess = await prisma.yokotenRank.create({
    data: { name: "Rango B - Proceso Similar" },
  });

  const yokotenArea = await prisma.yokotenRank.create({
    data: { name: "Rango C - Misma Área" },
  });

  const yokotenWorkstation = await prisma.yokotenRank.create({
    data: { name: "Rango D - Puesto Específico" },
  });

  // 8. Tipos de Empleo
  const empPermanent = await prisma.employmentType.create({ data: { name: "Efectivo Planta" } });

  const empContractor = await prisma.employmentType.create({ data: { name: "Contratista" } });

  const empTemporary = await prisma.employmentType.create({ data: { name: "Temporal" } });

  // 9. Frecuencia de Trabajo
  const freqDaily = await prisma.workFrequency.create({ data: { name: "Diaria / Turno" } });

  const freqWeekly = await prisma.workFrequency.create({ data: { name: "Semanal" } });

  const freqOccasional = await prisma.workFrequency.create({ data: { name: "Ocasional" } });

  // 10. Tipos de Puesto de Trabajo
  const jobOperator = await prisma.jobType.create({ data: { name: "Operario de Producción" } });

  const jobTechnician = await prisma.jobType.create({ data: { name: "Técnico Electromecánico" } });

  const jobForklift = await prisma.jobType.create({ data: { name: "Conductor de Autoelevador" } });

  const jobQuality = await prisma.jobType.create({ data: { name: "Inspector de Calidad" } });

  // 11. Clasificaciones
  const classPinch = await prisma.classification.create({
    data: { name: "Atrapamiento / Pellizco" },
  });

  const classSlip = await prisma.classification.create({
    data: { name: "Caída al mismo nivel" },
  });

  const classImpact = await prisma.classification.create({
    data: { name: "Golpe por o contra objeto" },
  });

  const classThermal = await prisma.classification.create({
    data: { name: "Contacto térmico" },
  });

  const classChemical = await prisma.classification.create({
    data: { name: "Contacto con sustancia química" },
  });

  const classErgonomic = await prisma.classification.create({
    data: { name: "Sobreesfuerzo postural" },
  });

  // 12. Lista de Incidentes Ficticios
  const incidentsData = [
    {
      title: "26.11.02_TBAR(S4)T",
      type: "T",
      description:
        "Atrapamiento parcial del guante de descarne en el rodillo secundario de la cinta transportadora de chasis. El operario activó la parada de emergencia inmediatamente sin sufrir lesiones dérmicas.",
      incidentDateTime: new Date("2026-11-02T14:30:00.000Z"),
      location: "Nave Principal - Bahía 4",
      area: "Ensamble Final",
      department: "Chasis y Montaje",
      managerId: Number(manager.user.id),
      machineEquipment: "Cinta Transportadora de Rodillos TR-04",
      severityId: severityMinor.id,
      shopAxisId: shopAssembly.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryNone.id,
      yokotenRankId: yokotenProcess.id,
      employmentTypeId: empPermanent.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobOperator.id,
      workstationName: "Estación 14 - Montaje de Amortiguadores",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      createdBy: Number(creator.user.id),
      classifications: [classPinch.id],
    },
    {
      title: "26.10.31_TBAR(S3)T",
      type: "T",
      description:
        "Resbalón y caída a nivel por pérdida de aceite lubricante en el pasillo de alimentación de la prensa tándem. Se administró atención de primeros auxilios por contusión leve en la muñeca izquierda.",
      incidentDateTime: new Date("2026-10-31T09:15:00.000Z"),
      location: "Sector Estampado - Pasillo Central",
      area: "Estampado",
      department: "Prensas",
      managerId: Number(manager.user.id),
      machineEquipment: "Prensa Hidráulica Tándem 800T",
      severityId: severityModerate.id,
      shopAxisId: shopStamping.id,
      operationProcedureId: procNonStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryFirstAid.id,
      yokotenRankId: yokotenArea.id,
      employmentTypeId: empPermanent.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobOperator.id,
      workstationName: "Bahía de Carga de Bobinas",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      createdBy: Number(creator.user.id),
      classifications: [classSlip.id],
    },
    {
      title: "26.10.28_TBAR(S3)T",
      type: "T",
      description:
        "Contacto térmico superficial con la boquilla de soldadura robotizada durante la tarea de cambio de consumibles y ajuste de tobera. Se colocó apósito estéril en el servicio médico de planta.",
      incidentDateTime: new Date("2026-10-28T16:45:00.000Z"),
      location: "Celda Robótica CR-03",
      area: "Carrocería",
      department: "Soldadura",
      managerId: Number(manager.user.id),
      machineEquipment: "Robot de Soldadura por Punto Kuka #3",
      severityId: severityModerate.id,
      shopAxisId: shopWelding.id,
      operationProcedureId: procPreventive.id,
      workClassificationId: workSetup.id,
      degreeOfInjuryId: injuryFirstAid.id,
      yokotenRankId: yokotenProcess.id,
      employmentTypeId: empPermanent.id,
      workFrequencyId: freqWeekly.id,
      jobTypeId: jobTechnician.id,
      workstationName: "Celda 03 - Armado de Laterales",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      createdBy: Number(creator.user.id),
      classifications: [classThermal.id],
    },
    {
      title: "26.10.25_TBAR(S2)E",
      type: "E",
      description:
        "Caída de contenedor plástico tipo KLT desde una altura de 2.2 metros mientras se realizaba el estibado en rack de almacenaje. El operario contratista sufrió traumatismo en el hombro con derivación médica externa.",
      incidentDateTime: new Date("2026-10-25T11:20:00.000Z"),
      location: "Almacén Central - Rack F-08",
      area: "Logística",
      department: "Almacenes y Secuenciado",
      managerId: Number(manager.user.id),
      machineEquipment: "Autoelevador Retráctil Linde #2",
      severityId: severityMajor.id,
      shopAxisId: shopLogistics.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryMedical.id,
      yokotenRankId: yokotenPlant.id,
      employmentTypeId: empContractor.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobForklift.id,
      workstationName: "Zona de Recepción y Estiba",
      isGrabable: true,
      isPrivacyCase: false,
      isOffsite: false,
      createdBy: Number(creator.user.id),
      classifications: [classImpact.id],
    },
    {
      title: "26.10.22_TBAR(S4)T",
      type: "T",
      description:
        "Desprendimiento de manguera flexible de aire comprimido por rotura de abrazadera en la línea de ensamble de puertas. La línea fue detenida de inmediato sin consecuencias para el personal.",
      incidentDateTime: new Date("2026-10-22T08:10:00.000Z"),
      location: "Línea de Puertas - Estación 6",
      area: "Ensamble",
      department: "Ensamble Secundario",
      managerId: Number(manager.user.id),
      machineEquipment: "Red Neumática Sector Puertas",
      severityId: severityMinor.id,
      shopAxisId: shopAssembly.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryNone.id,
      yokotenRankId: yokotenPlant.id,
      employmentTypeId: empPermanent.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobOperator.id,
      workstationName: "Estación 06 - Fijación de Cerraduras",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      createdBy: Number(creator.user.id),
      classifications: [classImpact.id],
    },
    {
      title: "26.10.19_TBAR(S3)T",
      type: "T",
      description:
        "Molestia lumbar aguda al levantar de forma manual una caja de bulonería de 25 kg sin solicitar asistencia ni utilizar carro de arrastre. Evaluado por servicio de ergonomía y kinesiología.",
      incidentDateTime: new Date("2026-10-19T15:00:00.000Z"),
      location: "Sector Premontaje Motor",
      area: "Ensamble",
      department: "Tren Motriz",
      managerId: Number(manager.user.id),
      machineEquipment: "Mesa de Trabajo Giratoria M-01",
      severityId: severityModerate.id,
      shopAxisId: shopAssembly.id,
      operationProcedureId: procNonStandard.id,
      workClassificationId: workNonRoutine.id,
      degreeOfInjuryId: injuryFirstAid.id,
      yokotenRankId: yokotenArea.id,
      employmentTypeId: empPermanent.id,
      workFrequencyId: freqWeekly.id,
      jobTypeId: jobOperator.id,
      workstationName: "Puesto 03 - Premontaje Alternador",
      isGrabable: false,
      isPrivacyCase: true,
      isOffsite: false,
      createdBy: Number(creator.user.id),
      classifications: [classErgonomic.id],
    },
    {
      title: "26.10.15_TBAR(S2)T",
      type: "T",
      description:
        "Fisura menor en peroné derecho tras impacto de paragolpes suspendido durante maniobra de transferencia manual desde el transportador aéreo. Licencia médica con tiempo perdido estimada en 14 días.",
      incidentDateTime: new Date("2026-10-15T13:40:00.000Z"),
      location: "Línea de Acabado - Puesto 21",
      area: "Ensamble Final",
      department: "Trim & Final",
      managerId: Number(manager.user.id),
      machineEquipment: "Transportador Aéreo EMS-02",
      severityId: severityMajor.id,
      shopAxisId: shopAssembly.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryLostTime.id,
      yokotenRankId: yokotenPlant.id,
      employmentTypeId: empPermanent.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobOperator.id,
      workstationName: "Estación 21 - Montaje de Paragolpes Delantero",
      isGrabable: true,
      isPrivacyCase: false,
      isOffsite: false,
      createdBy: Number(creator.user.id),
      classifications: [classImpact.id],
    },
    {
      title: "26.10.12_TBAR(S4)T",
      type: "T",
      description:
        "Salpicadura de disolvente desengrasante en antiparras de protección durante la limpieza de cabina de pintura. El equipo de protección personal impidió el contacto ocular directo.",
      incidentDateTime: new Date("2026-10-12T10:05:00.000Z"),
      location: "Cabina de Pintura #2",
      area: "Pintura",
      department: "Aplicación de Color",
      managerId: Number(manager.user.id),
      machineEquipment: "Sistema de Purga de Pistolas Automáticas",
      severityId: severityMinor.id,
      shopAxisId: shopPainting.id,
      operationProcedureId: procPreventive.id,
      workClassificationId: workCleaning.id,
      degreeOfInjuryId: injuryNone.id,
      yokotenRankId: yokotenProcess.id,
      employmentTypeId: empPermanent.id,
      workFrequencyId: freqWeekly.id,
      jobTypeId: jobOperator.id,
      workstationName: "Cabina 02 - Aplicación de Capa Base",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      createdBy: Number(creator.user.id),
      classifications: [classChemical.id],
    },
    {
      title: "26.10.08_TBAR(S4)E",
      type: "E",
      description:
        "Autoelevador de empresa contratista rozó el zócalo de protección peatonal en la intersección de portón 5 al realizar maniobra de giro en retroceso. No hubo peatones involucrados ni daños estructurales.",
      incidentDateTime: new Date("2026-10-08T17:30:00.000Z"),
      location: "Playón de Maniobras - Portón 5",
      area: "Logística Exterior",
      department: "Patios y Accesos",
      managerId: Number(manager.user.id),
      machineEquipment: "Autoelevador Diesel Toyota 3.0T",
      severityId: severityMinor.id,
      shopAxisId: shopLogistics.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryNone.id,
      yokotenRankId: yokotenArea.id,
      employmentTypeId: empContractor.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobForklift.id,
      workstationName: "Portón 5 - Ingreso de Proveedores",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      createdBy: Number(creator.user.id),
      classifications: [classImpact.id],
    },
    {
      title: "26.10.04_TBAR(S3)T",
      type: "T",
      description:
        "Golpe en el antebrazo derecho con la compuerta de acceso interbloqueada al vencer el amortiguador neumático de retención durante una ronda de inspección de calidad.",
      incidentDateTime: new Date("2026-10-04T12:00:00.000Z"),
      location: "Cabina de Medición CMM",
      area: "Calidad",
      department: "Control Metrológico",
      managerId: Number(manager.user.id),
      machineEquipment: "Máquina de Medición por Coordenadas Zeiss",
      severityId: severityModerate.id,
      shopAxisId: shopWelding.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryFirstAid.id,
      yokotenRankId: yokotenWorkstation.id,
      employmentTypeId: empPermanent.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobQuality.id,
      workstationName: "Laboratorio Dimensional CMM",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      createdBy: Number(creator.user.id),
      classifications: [classImpact.id],
    },
    {
      title: "26.09.29_TBAR(S1)T",
      type: "T",
      description:
        "Casi atrapamiento de extremidad superior en alimentador automático de prensa al intentar retirar una rebaba metálica sin bloquear la celda con candado LOTO personal. El sistema de cortinas ópticas detuvo el ciclo.",
      incidentDateTime: new Date("2026-09-29T18:50:00.000Z"),
      location: "Línea de Estampado Mayor",
      area: "Prensas",
      department: "Estampado Automotriz",
      managerId: Number(manager.user.id),
      machineEquipment: "Alimentador Automatizado de Chapa AL-01",
      severityId: severityCritical.id,
      shopAxisId: shopStamping.id,
      operationProcedureId: procNonStandard.id,
      workClassificationId: workNonRoutine.id,
      degreeOfInjuryId: injuryNone.id,
      yokotenRankId: yokotenPlant.id,
      employmentTypeId: empPermanent.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobOperator.id,
      workstationName: "Prensa Transfer 1200T - Estación 1",
      isGrabable: true,
      isPrivacyCase: false,
      isOffsite: false,
      createdBy: Number(creator.user.id),
      classifications: [classPinch.id],
    },
    {
      title: "26.09.22_TBAR(S4)T",
      type: "T",
      description:
        "Tropiezo con pasacables temporal instalado en el piso durante tareas de mantenimiento en el sector de subestación eléctrica. Sin lesiones constatadas.",
      incidentDateTime: new Date("2026-09-22T08:45:00.000Z"),
      location: "Subestación Eléctrica SE-02",
      area: "Mantenimiento General",
      department: "Servicios Auxiliares",
      managerId: Number(manager.user.id),
      machineEquipment: "Tablero Eléctrico General de Distribución",
      severityId: severityMinor.id,
      shopAxisId: shopAssembly.id,
      operationProcedureId: procCorrective.id,
      workClassificationId: workNonRoutine.id,
      degreeOfInjuryId: injuryNone.id,
      yokotenRankId: yokotenArea.id,
      employmentTypeId: empTemporary.id,
      workFrequencyId: freqOccasional.id,
      jobTypeId: jobTechnician.id,
      workstationName: "Sala de Celdas de Media Tensión",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      createdBy: Number(creator.user.id),
      classifications: [classSlip.id],
    },
  ];

  for (const incident of incidentsData) {
    const { classifications, ...incidentData } = incident;

    await prisma.incident.create({
      data: {
        ...incidentData,
        classifications: {
          connect: classifications.map((id) => ({ id })),
        },
      },
      include: { classifications: true },
    });

    console.log(`Incidente creado: ${incident.title}`);
  }

  console.log("Seed completado exitosamente.");
}

main()
  .then(() => {
    process.exit(0);
  })
  .catch((e) => {
    console.error("Error en el seed:", e);
    process.exit(1);
  });
