import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

async function main() {
  console.log("Iniciando seed de datos...");

  async function getOrCreateEmployee(body: {
    name: string;
    email: string;
    username: string;
    password: string;
    position: string;
    organizationalUnit: string;
    role?: string;
  }) {
    const legajo = Number(body.username);

    const existingByEmail = await prisma.employee.findUnique({
      where: { email: body.email },
    });

    const existingByUsername = await prisma.employee.findUnique({
      where: { username: legajo },
    });

    const existing = existingByEmail ?? existingByUsername;

    if (existing) {
      const updated = await prisma.employee.update({
        where: { id: existing.id },
        data: {
          name: body.name,
          email: body.email,
          username: legajo,
          position: body.position,
          organizationalUnit: body.organizationalUnit,
          role: body.role ?? existing.role ?? "tm",
        },
      });

      try {
        await auth.api.setUserPassword({
          body: {
            userId: String(existing.id),
            newPassword: body.password,
          },
        });
      } catch {
        // Ignorar si falla la sincronización de contraseña
      }

      return { user: updated };
    }

    const { role, ...signUpBody } = body;
    const res = await auth.api.signUpEmail({ body: signUpBody });

    if (role) {
      const updated = await prisma.employee.update({
        where: { id: Number(res.user.id) },
        data: { role },
      });

      return { user: updated };
    }

    return res;
  }

  async function getOrCreateExternalPerson(data: {
    name: string;
    phone: string;
    email: string;
    notes?: string;
  }) {
    const existing = await prisma.externalPerson.findFirst({
      where: { email: data.email },
    });

    if (existing) return existing;

    return await prisma.externalPerson.create({ data });
  }

  async function getOrCreateFile(data: {
    name: string;
    path: string;
    mimeType?: string;
    createdBy: number;
    deletedAt?: Date | null;
    deletedBy?: number | null;
  }) {
    const existing = await prisma.file.findFirst({
      where: { path: data.path },
    });

    if (existing) return existing;

    return await prisma.file.create({ data });
  }

  // 1. Empleados del sistema y de planta
  // oxlint-disable-next-line no-unused-vars
  const admin = await getOrCreateEmployee({
    name: "Administrador",
    email: "admin@kikenzero.com",
    username: "1",
    password: "12345678",
    position: "Administrador del Sistema",
    organizationalUnit: "Sistemas / IT",
    role: "admin",
  });

  const hse = await getOrCreateEmployee({
    name: "John Doe",
    email: "john.doe@kikenzero.com",
    username: "2",
    password: "12345678",
    position: "Supervisor HSE",
    organizationalUnit: "Seguridad e Higiene",
    role: "hse",
  });

  const manager = await getOrCreateEmployee({
    name: "Carlos Gómez",
    email: "carlos.gomez@kikenzero.com",
    username: "3",
    password: "12345678",
    position: "Gerente de Planta",
    organizationalUnit: "Dirección de Operaciones",
    role: "management",
  });

  const tm1 = await getOrCreateEmployee({
    name: "Lucas Benítez",
    email: "lucas.benitez@kikenzero.com",
    username: "4",
    password: "12345678",
    position: "Operario de Montaje",
    organizationalUnit: "Ensamble Final",
    role: "tm",
  });

  const tl = await getOrCreateEmployee({
    name: "Mariana Costa",
    email: "mariana.costa@kikenzero.com",
    username: "5",
    password: "12345678",
    position: "Técnica Electromecánica",
    organizationalUnit: "Mantenimiento General",
    role: "tl",
  });

  const tm2 = await getOrCreateEmployee({
    name: "Diego Fernández",
    email: "diego.fernandez@kikenzero.com",
    username: "6",
    password: "12345678",
    position: "Conductor de Autoelevador",
    organizationalUnit: "Logística y Almacén",
    role: "tm",
  });

  const tm3 = await getOrCreateEmployee({
    name: "Sofía Romero",
    email: "sofia.romero@kikenzero.com",
    username: "7",
    password: "12345678",
    position: "Inspectora de Calidad",
    organizationalUnit: "Control Metrológico",
    role: "tm",
  });

  const tm5 = await getOrCreateEmployee({
    name: "Javier Morales",
    email: "javier.morales@kikenzero.com",
    username: "8",
    password: "12345678",
    position: "Soldador Especialista",
    organizationalUnit: "Soldadura y Carrocería",
    role: "tm",
  });

  const tm6 = await getOrCreateEmployee({
    name: "Valentina Rossi",
    email: "valentina.rossi@kikenzero.com",
    username: "9",
    password: "12345678",
    position: "Operaria de Prensa",
    organizationalUnit: "Estampado y Prensas",
    role: "tm",
  });

  // 2. Personas externas
  const ext1 = await getOrCreateExternalPerson({
    name: "Roberto Méndez",
    phone: "+54 11 4455-1234",
    email: "roberto.mendez@translog.com",
    notes: "Chofer de transporte logístico externo - TransLog",
  });

  const ext2 = await getOrCreateExternalPerson({
    name: "Gabriela Álvarez",
    phone: "+54 11 4455-5678",
    email: "gabriela.alvarez@techserv.com",
    notes: "Supervisora de mantenimiento mecánico tercerizado - TechServ",
  });

  const ext3 = await getOrCreateExternalPerson({
    name: "Esteban Castro",
    phone: "+54 11 4455-9012",
    email: "esteban.castro@limpiezaplus.com",
    notes: "Operario de saneamiento industrial y descontaminación - Limpieza Plus",
  });

  const ext4 = await getOrCreateExternalPerson({
    name: "Laura Gutiérrez",
    phone: "+54 11 4455-3456",
    email: "laura.gutierrez@robotica.com",
    notes: "Ingeniera de integración de robótica industrial - Robótica Avanzada",
  });

  const ext5 = await getOrCreateExternalPerson({
    name: "Marcelo Vega",
    phone: "+54 11 4455-7890",
    email: "marcelo.vega@neumatech.com",
    notes: "Técnico especialista en fluidos y redes neumáticas - NeumaTech",
  });

  const ext6 = await getOrCreateExternalPerson({
    name: "Natalia Suárez",
    phone: "+54 11 4455-2345",
    email: "natalia.suarez@safetyaudit.com",
    notes: "Auditora externa de seguridad e higiene laboral - SafetyAudit Corp",
  });

  // 3. Severidades
  // oxlint-disable-next-line no-unused-vars
  const severityFatal = await prisma.severity.upsert({
    where: { code: "FATAL" },
    update: { name: "Fatal", color: "catastrophic", isActive: true },
    create: { code: "FATAL", name: "Fatal", color: "catastrophic", isActive: true },
  });

  const severityDisability = await prisma.severity.upsert({
    where: { code: "DISABILITY" },
    update: { name: "Discapacidad", color: "catastrophic", isActive: true },
    create: { code: "DISABILITY", name: "Discapacidad", color: "catastrophic", isActive: true },
  });

  const severityLtc = await prisma.severity.upsert({
    where: { code: "LTC" },
    update: { name: "Caso con Tiempo Perdido", color: "critical", isActive: true },
    create: { code: "LTC", name: "Caso con Tiempo Perdido", color: "critical", isActive: true },
  });

  const severityD1 = await prisma.severity.upsert({
    where: { code: "D1" },
    update: { name: "Accidente con un día perdido", color: "critical", isActive: true },
    create: { code: "D1", name: "Accidente con un día perdido", color: "critical", isActive: true },
  });

  const severityD2 = await prisma.severity.upsert({
    where: { code: "D2" },
    update: { name: "Accidente con múltiples días perdidos", color: "critical", isActive: true },
    create: {
      code: "D2",
      name: "Accidente con múltiples días perdidos",
      color: "critical",
      isActive: true,
    },
  });

  const severityFa = await prisma.severity.upsert({
    where: { code: "FA" },
    update: { name: "Primeros Auxilios", color: "moderate", isActive: true },
    create: { code: "FA", name: "Primeros Auxilios", color: "moderate", isActive: true },
  });

  const severityNm = await prisma.severity.upsert({
    where: { code: "NM" },
    update: { name: "Casi Accidente", color: "warning", isActive: true },
    create: { code: "NM", name: "Casi Accidente", color: "warning", isActive: true },
  });

  // 4. Ejes de Taller (Shop Axis)
  const shopAssembly =
    (await prisma.shopAxis.findFirst({ where: { name: "Línea de Ensamble" } })) ??
    (await prisma.shopAxis.create({ data: { name: "Línea de Ensamble" } }));

  const shopStamping =
    (await prisma.shopAxis.findFirst({ where: { name: "Estampado y Prensas" } })) ??
    (await prisma.shopAxis.create({ data: { name: "Estampado y Prensas" } }));

  const shopWelding =
    (await prisma.shopAxis.findFirst({ where: { name: "Soldadura y Carrocería" } })) ??
    (await prisma.shopAxis.create({ data: { name: "Soldadura y Carrocería" } }));

  const shopPainting =
    (await prisma.shopAxis.findFirst({ where: { name: "Pintura" } })) ??
    (await prisma.shopAxis.create({ data: { name: "Pintura" } }));

  const shopLogistics =
    (await prisma.shopAxis.findFirst({ where: { name: "Logística y Almacén" } })) ??
    (await prisma.shopAxis.create({ data: { name: "Logística y Almacén" } }));

  // 5. Procedimientos de Operación
  const procStandard =
    (await prisma.operationProcedure.findFirst({ where: { name: "Operación Estándar (SOP)" } })) ??
    (await prisma.operationProcedure.create({
      data: { name: "Operación Estándar (SOP)" },
    }));

  const procNonStandard =
    (await prisma.operationProcedure.findFirst({ where: { name: "Operación No Estándar" } })) ??
    (await prisma.operationProcedure.create({
      data: { name: "Operación No Estándar" },
    }));

  const procPreventive =
    (await prisma.operationProcedure.findFirst({ where: { name: "Mantenimiento Preventivo" } })) ??
    (await prisma.operationProcedure.create({
      data: { name: "Mantenimiento Preventivo" },
    }));

  const procCorrective =
    (await prisma.operationProcedure.findFirst({ where: { name: "Mantenimiento Correctivo" } })) ??
    (await prisma.operationProcedure.create({
      data: { name: "Mantenimiento Correctivo" },
    }));

  // 6. Clasificaciones de Trabajo
  const workRoutine =
    (await prisma.workClassification.findFirst({ where: { name: "Trabajo de Rutina" } })) ??
    (await prisma.workClassification.create({
      data: { name: "Trabajo de Rutina" },
    }));

  const workNonRoutine =
    (await prisma.workClassification.findFirst({ where: { name: "Trabajo No Rutinario" } })) ??
    (await prisma.workClassification.create({
      data: { name: "Trabajo No Rutinario" },
    }));

  const workSetup =
    (await prisma.workClassification.findFirst({ where: { name: "Puesta a Punto" } })) ??
    (await prisma.workClassification.create({
      data: { name: "Puesta a Punto" },
    }));

  const workCleaning =
    (await prisma.workClassification.findFirst({ where: { name: "Limpieza y Despeje" } })) ??
    (await prisma.workClassification.create({
      data: { name: "Limpieza y Despeje" },
    }));

  // 7. Grados de Lesión
  const injuryNone =
    (await prisma.degreeOfInjury.findFirst({ where: { name: "Sin Lesión (Casi Accidente)" } })) ??
    (await prisma.degreeOfInjury.create({
      data: { name: "Sin Lesión (Casi Accidente)" },
    }));

  const injuryFirstAid =
    (await prisma.degreeOfInjury.findFirst({ where: { name: "Primeros Auxilios" } })) ??
    (await prisma.degreeOfInjury.create({
      data: { name: "Primeros Auxilios" },
    }));

  const injuryMedical =
    (await prisma.degreeOfInjury.findFirst({ where: { name: "Tratamiento Sin Días Perdidos" } })) ??
    (await prisma.degreeOfInjury.create({
      data: { name: "Tratamiento Médico Sin Días Perdidos" },
    }));

  const injuryLostTime =
    (await prisma.degreeOfInjury.findFirst({ where: { name: "Con Días Perdidos (LTI)" } })) ??
    (await prisma.degreeOfInjury.create({
      data: { name: "Con Días Perdidos (LTI)" },
    }));

  // 8. Rangos Yokoten
  const yokotenPlant =
    (await prisma.yokotenRank.findFirst({ where: { name: "Rango A - Planta Completa" } })) ??
    (await prisma.yokotenRank.create({
      data: { name: "Rango A - Planta Completa" },
    }));

  const yokotenProcess =
    (await prisma.yokotenRank.findFirst({ where: { name: "Rango B - Proceso Similar" } })) ??
    (await prisma.yokotenRank.create({
      data: { name: "Rango B - Proceso Similar" },
    }));

  const yokotenArea =
    (await prisma.yokotenRank.findFirst({ where: { name: "Rango C - Misma Área" } })) ??
    (await prisma.yokotenRank.create({
      data: { name: "Rango C - Misma Área" },
    }));

  const yokotenWorkstation =
    (await prisma.yokotenRank.findFirst({ where: { name: "Rango D - Puesto Específico" } })) ??
    (await prisma.yokotenRank.create({
      data: { name: "Rango D - Puesto Específico" },
    }));

  // 9. Tipos de Empleo
  const empPermanent =
    (await prisma.employmentType.findFirst({ where: { name: "Efectivo Planta" } })) ??
    (await prisma.employmentType.create({ data: { name: "Efectivo Planta" } }));

  const empContractor =
    (await prisma.employmentType.findFirst({ where: { name: "Contratista" } })) ??
    (await prisma.employmentType.create({ data: { name: "Contratista" } }));

  const empTemporary =
    (await prisma.employmentType.findFirst({ where: { name: "Temporal" } })) ??
    (await prisma.employmentType.create({ data: { name: "Temporal" } }));

  // 10. Frecuencia de Trabajo
  const freqDaily =
    (await prisma.workFrequency.findFirst({ where: { name: "Diaria / Turno" } })) ??
    (await prisma.workFrequency.create({ data: { name: "Diaria / Turno" } }));

  const freqWeekly =
    (await prisma.workFrequency.findFirst({ where: { name: "Semanal" } })) ??
    (await prisma.workFrequency.create({ data: { name: "Semanal" } }));

  const freqOccasional =
    (await prisma.workFrequency.findFirst({ where: { name: "Ocasional" } })) ??
    (await prisma.workFrequency.create({ data: { name: "Ocasional" } }));

  // 11. Tipos de Puesto de Trabajo
  const jobOperator =
    (await prisma.jobType.findFirst({ where: { name: "Operario de Producción" } })) ??
    (await prisma.jobType.create({ data: { name: "Operario de Producción" } }));

  const jobTechnician =
    (await prisma.jobType.findFirst({ where: { name: "Técnico Electromecánico" } })) ??
    (await prisma.jobType.create({ data: { name: "Técnico Electromecánico" } }));

  const jobForklift =
    (await prisma.jobType.findFirst({ where: { name: "Conductor de Autoelevador" } })) ??
    (await prisma.jobType.create({ data: { name: "Conductor de Autoelevador" } }));

  const jobQuality =
    (await prisma.jobType.findFirst({ where: { name: "Inspector de Calidad" } })) ??
    (await prisma.jobType.create({ data: { name: "Inspector de Calidad" } }));

  // 12. Clasificaciones
  const classPinch =
    (await prisma.classification.findFirst({ where: { name: "Atrapamiento / Pellizco" } })) ??
    (await prisma.classification.create({
      data: { name: "Atrapamiento / Pellizco" },
    }));

  const classSlip =
    (await prisma.classification.findFirst({ where: { name: "Caída al mismo nivel" } })) ??
    (await prisma.classification.create({
      data: { name: "Caída al mismo nivel" },
    }));

  const classImpact =
    (await prisma.classification.findFirst({ where: { name: "Golpe por o contra objeto" } })) ??
    (await prisma.classification.create({
      data: { name: "Golpe por o contra objeto" },
    }));

  const classThermal =
    (await prisma.classification.findFirst({ where: { name: "Contacto térmico" } })) ??
    (await prisma.classification.create({
      data: { name: "Contacto térmico" },
    }));

  const classChemical =
    (await prisma.classification.findFirst({
      where: { name: "Contacto con sustancia química" },
    })) ??
    (await prisma.classification.create({
      data: { name: "Contacto con sustancia química" },
    }));

  const classErgonomic =
    (await prisma.classification.findFirst({
      where: { name: "Sobreesfuerzo postural" },
    })) ??
    (await prisma.classification.create({
      data: { name: "Sobreesfuerzo postural" },
    }));

  // 13. Archivos (Files)
  const file1 = await getOrCreateFile({
    name: "informe-preliminar-cinta-tr04.pdf",
    path: "/uploads/incidents/informe-preliminar-cinta-tr04.pdf",
    mimeType: "application/pdf",
    createdBy: Number(hse.user.id),
  });

  const file2 = await getOrCreateFile({
    name: "foto-rodillo-atrapamiento.jpg",
    path: "/uploads/incidents/foto-rodillo-atrapamiento.jpg",
    mimeType: "image/jpeg",
    createdBy: Number(hse.user.id),
  });

  const file3 = await getOrCreateFile({
    name: "registro-derrame-aceite-prensa.png",
    path: "/uploads/incidents/registro-derrame-aceite-prensa.png",
    mimeType: "image/png",
    createdBy: Number(tm6.user.id),
  });

  const file4 = await getOrCreateFile({
    name: "certificado-medico-lti.pdf",
    path: "/uploads/medical/certificado-medico-lti.pdf",
    mimeType: "application/pdf",
    createdBy: Number(hse.user.id),
  });

  const file5 = await getOrCreateFile({
    name: "evaluacion-ergonomica-puesto03.pdf",
    path: "/uploads/ergonomics/evaluacion-ergonomica-puesto03.pdf",
    mimeType: "application/pdf",
    createdBy: Number(hse.user.id),
  });

  const file6 = await getOrCreateFile({
    name: "acta-inspeccion-calidad-cmm.pdf",
    path: "/uploads/quality/acta-inspeccion-calidad-cmm.pdf",
    mimeType: "application/pdf",
    createdBy: Number(tm3.user.id),
  });

  const file7 = await getOrCreateFile({
    name: "declaracion-testigo-logistica.docx",
    path: "/uploads/witnesses/declaracion-testigo-logistica.docx",
    mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    createdBy: Number(manager.user.id),
  });

  const file8 = await getOrCreateFile({
    name: "peritaje-valvula-vapor.pdf",
    path: "/uploads/technical/peritaje-valvula-vapor.pdf",
    mimeType: "application/pdf",
    createdBy: Number(tl.user.id),
  });

  const file9 = await getOrCreateFile({
    name: "foto-danio-paragolpes.jpg",
    path: "/uploads/incidents/foto-danio-paragolpes.jpg",
    mimeType: "image/jpeg",
    createdBy: Number(hse.user.id),
  });

  const file10 = await getOrCreateFile({
    name: "adjunto-anulado-duplicado.pdf",
    path: "/uploads/temp/adjunto-anulado-duplicado.pdf",
    mimeType: "application/pdf",
    createdBy: Number(hse.user.id),
    deletedAt: new Date("2026-10-24T12:00:00.000Z"),
    deletedBy: Number(manager.user.id),
  });

  // 13.5. Daños Potenciales (Potential Harm)
  const harmImpact =
    (await prisma.potentialHarm.findFirst({
      where: { description: "Golpe / Impacto contra objeto" },
    })) ??
    (await prisma.potentialHarm.create({
      data: { description: "Golpe / Impacto contra objeto" },
    }));

  const harmPinch =
    (await prisma.potentialHarm.findFirst({ where: { description: "Atrapamiento / Pellizco" } })) ??
    (await prisma.potentialHarm.create({
      data: { description: "Atrapamiento / Pellizco" },
    }));

  const harmSlip =
    (await prisma.potentialHarm.findFirst({
      where: { description: "Caída al mismo nivel / Resbalón" },
    })) ??
    (await prisma.potentialHarm.create({
      data: { description: "Caída al mismo nivel / Resbalón" },
    }));

  const harmCut =
    (await prisma.potentialHarm.findFirst({ where: { description: "Corte / Laceración" } })) ??
    (await prisma.potentialHarm.create({
      data: { description: "Corte / Laceración" },
    }));

  const harmErgonomic =
    (await prisma.potentialHarm.findFirst({
      where: { description: "Sobreesfuerzo / Ergonómico" },
    })) ??
    (await prisma.potentialHarm.create({
      data: { description: "Sobreesfuerzo / Ergonómico" },
    }));

  const harmChemical =
    (await prisma.potentialHarm.findFirst({
      where: { description: "Contacto químico / Salpicadura" },
    })) ??
    (await prisma.potentialHarm.create({
      data: { description: "Contacto químico / Salpicadura" },
    }));

  const harmElectric =
    (await prisma.potentialHarm.findFirst({ where: { description: "Riesgo eléctrico" } })) ??
    (await prisma.potentialHarm.create({
      data: { description: "Riesgo eléctrico" },
    }));

  const harmThermal =
    (await prisma.potentialHarm.findFirst({
      where: { description: "Contacto térmico / Quemadura" },
    })) ??
    (await prisma.potentialHarm.create({
      data: { description: "Contacto térmico / Quemadura" },
    }));

  // 14. Departamentos
  const deptChassis = await prisma.department.upsert({
    where: { code: "DEP-CHAS-MONT" },
    update: { name: "Chasis y Montaje" },
    create: { code: "DEP-CHAS-MONT", name: "Chasis y Montaje" },
  });

  const deptPresses = await prisma.department.upsert({
    where: { code: "DEP-PRENSAS" },
    update: { name: "Prensas" },
    create: { code: "DEP-PRENSAS", name: "Prensas" },
  });

  const deptWelding = await prisma.department.upsert({
    where: { code: "DEP-SOLDADURA" },
    update: { name: "Soldadura" },
    create: { code: "DEP-SOLDADURA", name: "Soldadura" },
  });

  const deptWarehouses = await prisma.department.upsert({
    where: { code: "DEP-ALM-SECU" },
    update: { name: "Almacenes y Secuenciado" },
    create: { code: "DEP-ALM-SECU", name: "Almacenes y Secuenciado" },
  });

  const deptSecAssembly = await prisma.department.upsert({
    where: { code: "DEP-ENS-SEC" },
    update: { name: "Ensamble Secundario" },
    create: { code: "DEP-ENS-SEC", name: "Ensamble Secundario" },
  });

  const deptPowertrain = await prisma.department.upsert({
    where: { code: "DEP-TREN-MOT" },
    update: { name: "Tren Motriz" },
    create: { code: "DEP-TREN-MOT", name: "Tren Motriz" },
  });

  const deptTrimFinal = await prisma.department.upsert({
    where: { code: "DEP-TRIM-FIN" },
    update: { name: "Trim & Final" },
    create: { code: "DEP-TRIM-FIN", name: "Trim & Final" },
  });

  const deptColor = await prisma.department.upsert({
    where: { code: "DEP-APL-COLOR" },
    update: { name: "Aplicación de Color" },
    create: { code: "DEP-APL-COLOR", name: "Aplicación de Color" },
  });

  const deptYards = await prisma.department.upsert({
    where: { code: "DEP-PAT-ACC" },
    update: { name: "Patios y Accesos" },
    create: { code: "DEP-PAT-ACC", name: "Patios y Accesos" },
  });

  const deptMetrology = await prisma.department.upsert({
    where: { code: "DEP-CTRL-MET" },
    update: { name: "Control Metrológico" },
    create: { code: "DEP-CTRL-MET", name: "Control Metrológico" },
  });

  const deptStamping = await prisma.department.upsert({
    where: { code: "DEP-ESTAMP-AUTO" },
    update: { name: "Estampado Automotriz" },
    create: { code: "DEP-ESTAMP-AUTO", name: "Estampado Automotriz" },
  });

  const deptAuxServices = await prisma.department.upsert({
    where: { code: "DEP-SERV-AUX" },
    update: { name: "Servicios Auxiliares" },
    create: { code: "DEP-SERV-AUX", name: "Servicios Auxiliares" },
  });

  const deptEnergyFluids = await prisma.department.upsert({
    where: { code: "DEP-ENERG-FLUID" },
    update: { name: "Energías y Fluidos" },
    create: { code: "DEP-ENERG-FLUID", name: "Energías y Fluidos" },
  });

  const deptExtLogistics = await prisma.department.upsert({
    where: { code: "DEP-LOG-EXT" },
    update: { name: "Logística Externa" },
    create: { code: "DEP-LOG-EXT", name: "Logística Externa" },
  });

  const deptChemLab = await prisma.department.upsert({
    where: { code: "DEP-LAB-QUIM" },
    update: { name: "Laboratorio Químico" },
    create: { code: "DEP-LAB-QUIM", name: "Laboratorio Químico" },
  });

  // 15. Colección variada de Incidentes
  const incidentsData = [
    {
      title: "26.11.04_TBAR(D1)T_001",
      type: "T",
      description:
        "Desprendimiento de perno de fijación en brazo neumático durante ajuste de torque en celda de montaje de bastidor. Contusión en mano derecha asistida en centro médico interno.",
      incidentDateTime: new Date("2026-11-04T08:30:00.000Z"),
      location: "Línea de Bastidores - Puesto 08",
      area: "Ensamble Final",
      departmentId: deptChassis.id,
      managerId: Number(manager.user.id),
      machineEquipment: "Manipulador Neumático Dalmec PM-02",
      severityId: severityD1.id,
      shopAxisId: shopAssembly.id,
      operationProcedureId: procCorrective.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryFirstAid.id,
      yokotenRankId: yokotenProcess.id,
      employmentTypeId: empPermanent.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobOperator.id,
      workstationName: "Estación 08 - Bastidor y Eje Trasero",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      createdBy: Number(hse.user.id),
      classifications: [classImpact.id, classPinch.id],
      involvedEmployees: [Number(tm1.user.id), Number(tm5.user.id)],
      involvedExternalPeople: [ext5.id],
      witnessEmployees: [Number(tm3.user.id)],
      witnessExternalPeople: [ext4.id],
      attachments: [],
    },
    {
      title: "26.11.02_TBAR(NM)T_001",
      type: "T",
      description:
        "Atrapamiento parcial del guante de descarne en el rodillo secundario de la cinta transportadora de chasis. El operario activó la parada de emergencia inmediatamente sin sufrir lesiones dérmicas.",
      incidentDateTime: new Date("2026-11-02T14:30:00.000Z"),
      location: "Nave Principal - Bahía 4",
      area: "Ensamble Final",
      departmentId: deptChassis.id,
      managerId: Number(manager.user.id),
      machineEquipment: "Cinta Transportadora de Rodillos TR-04",
      severityId: severityNm.id,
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
      createdBy: Number(hse.user.id),
      classifications: [classPinch.id],
      involvedEmployees: [Number(tm1.user.id)],
      involvedExternalPeople: [ext2.id],
      witnessEmployees: [Number(tl.user.id)],
      witnessExternalPeople: [ext3.id],
      attachments: [file1.id, file2.id],
    },
    {
      title: "26.10.31_TBAR(FA)T_001",
      type: "T",
      description:
        "Resbalón y caída a nivel por pérdida de aceite lubricante en el pasillo de alimentación de la prensa tándem. Se administró atención de primeros auxilios por contusión leve en la muñeca izquierda.",
      incidentDateTime: new Date("2026-10-31T09:15:00.000Z"),
      location: "Sector Estampado - Pasillo Central",
      area: "Estampado",
      departmentId: deptPresses.id,
      managerId: Number(manager.user.id),
      machineEquipment: "Prensa Hidráulica Tándem 800T",
      severityId: severityFa.id,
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
      createdBy: Number(hse.user.id),
      classifications: [classSlip.id],
      involvedEmployees: [Number(tm6.user.id)],
      involvedExternalPeople: [ext3.id],
      witnessEmployees: [Number(tm2.user.id)],
      witnessExternalPeople: [ext5.id],
      attachments: [file3.id],
    },
    {
      title: "26.10.28_TBAR(FA)T_001",
      type: "T",
      description:
        "Contacto térmico superficial con la boquilla de soldadura robotizada durante la tarea de cambio de consumibles y ajuste de tobera. Se colocó apósito estéril en el servicio médico de planta.",
      incidentDateTime: new Date("2026-10-28T16:45:00.000Z"),
      location: "Celda Robótica CR-03",
      area: "Carrocería",
      departmentId: deptWelding.id,
      managerId: Number(manager.user.id),
      machineEquipment: "Robot de Soldadura por Punto Kuka #3",
      severityId: severityFa.id,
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
      createdBy: Number(hse.user.id),
      classifications: [classThermal.id],
      involvedEmployees: [Number(tm5.user.id)],
      involvedExternalPeople: [ext4.id],
      witnessEmployees: [Number(tm3.user.id)],
      witnessExternalPeople: [ext2.id],
      attachments: [],
    },
    {
      title: "26.10.25_TBAR(LTC)E_001",
      type: "E",
      description:
        "Caída de contenedor plástico tipo KLT desde una altura de 2.2 metros mientras se realizaba el estibado en rack de almacenaje. El operario contratista sufrió traumatismo en el hombro con derivación médica externa.",
      incidentDateTime: new Date("2026-10-25T11:20:00.000Z"),
      location: "Almacén Central - Rack F-08",
      area: "Logística",
      departmentId: deptWarehouses.id,
      managerId: Number(manager.user.id),
      machineEquipment: "Autoelevador Retráctil Linde #2",
      severityId: severityLtc.id,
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
      createdBy: Number(hse.user.id),
      classifications: [classImpact.id],
      involvedEmployees: [Number(tm2.user.id)],
      involvedExternalPeople: [ext1.id],
      witnessEmployees: [Number(tm1.user.id)],
      witnessExternalPeople: [ext6.id],
      attachments: [file4.id, file7.id],
    },
    {
      title: "26.10.22_TBAR(NM)T_001",
      type: "T",
      description:
        "Desprendimiento de manguera flexible de aire comprimido por rotura de abrazadera en la línea de ensamble de puertas. La línea fue detenida de inmediato sin consecuencias para el personal. (Reporte desestimado y eliminado por duplicación en el relevo de turno).",
      incidentDateTime: new Date("2026-10-22T08:10:00.000Z"),
      location: "Línea de Puertas - Estación 6",
      area: "Ensamble",
      departmentId: deptSecAssembly.id,
      managerId: Number(manager.user.id),
      machineEquipment: "Red Neumática Sector Puertas",
      severityId: severityNm.id,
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
      createdBy: Number(hse.user.id),
      deletedAt: new Date("2026-10-23T11:00:00.000Z"),
      deletedBy: Number(manager.user.id),
      classifications: [classImpact.id],
      involvedEmployees: [Number(tl.user.id)],
      involvedExternalPeople: [ext5.id],
      witnessEmployees: [Number(tm1.user.id)],
      witnessExternalPeople: [ext4.id],
      attachments: [file10.id],
    },
    {
      title: "26.10.19_TBAR(FA)T_001",
      type: "T",
      description:
        "Molestia lumbar aguda al levantar de forma manual una caja de bulonería de 25 kg sin solicitar asistencia ni utilizar carro de arrastre. Evaluado por servicio de ergonomía y kinesiología.",
      incidentDateTime: new Date("2026-10-19T15:00:00.000Z"),
      location: "Sector Premontaje Motor",
      area: "Ensamble",
      departmentId: deptPowertrain.id,
      managerId: Number(manager.user.id),
      machineEquipment: "Mesa de Trabajo Giratoria M-01",
      severityId: severityFa.id,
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
      createdBy: Number(hse.user.id),
      classifications: [classErgonomic.id],
      involvedEmployees: [Number(tm1.user.id)],
      involvedExternalPeople: [ext1.id],
      witnessEmployees: [Number(tm5.user.id)],
      witnessExternalPeople: [ext6.id],
      attachments: [file5.id],
    },
    {
      title: "26.10.15_TBAR(D2)T_001",
      type: "T",
      description:
        "Fisura menor en peroné derecho tras impacto de paragolpes suspendido durante maniobra de transferencia manual desde el transportador aéreo. Licencia médica con tiempo perdido estimada en 14 días.",
      incidentDateTime: new Date("2026-10-15T13:40:00.000Z"),
      location: "Línea de Acabado - Puesto 21",
      area: "Ensamble Final",
      departmentId: deptTrimFinal.id,
      managerId: Number(manager.user.id),
      machineEquipment: "Transportador Aéreo EMS-02",
      severityId: severityD2.id,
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
      createdBy: Number(hse.user.id),
      classifications: [classImpact.id],
      involvedEmployees: [Number(tm5.user.id), Number(tm1.user.id)],
      involvedExternalPeople: [ext2.id],
      witnessEmployees: [Number(tl.user.id)],
      witnessExternalPeople: [ext3.id],
      attachments: [file9.id],
    },
    {
      title: "26.10.12_TBAR(NM)T_001",
      type: "T",
      description:
        "Salpicadura de disolvente desengrasante en antiparras de protección durante la limpieza de cabina de pintura. El equipo de protección personal impidió el contacto ocular directo. (Eliminado del registro de incidentes al corroborarse cumplimiento preventivo e integrarse al plan de observaciones).",
      incidentDateTime: new Date("2026-10-12T10:05:00.000Z"),
      location: "Cabina de Pintura #2",
      area: "Pintura",
      departmentId: deptColor.id,
      managerId: Number(manager.user.id),
      machineEquipment: "Sistema de Purga de Pistolas Automáticas",
      severityId: severityNm.id,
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
      createdBy: Number(hse.user.id),
      deletedAt: new Date("2026-10-13T17:00:00.000Z"),
      deletedBy: Number(hse.user.id),
      classifications: [classChemical.id],
      involvedEmployees: [Number(tm6.user.id)],
      involvedExternalPeople: [ext3.id],
      witnessEmployees: [Number(tm3.user.id)],
      witnessExternalPeople: [ext5.id],
      attachments: [],
    },
    {
      title: "26.10.08_TBAR(NM)E_001",
      type: "E",
      description:
        "Autoelevador de empresa contratista rozó el zócalo de protección peatonal en la intersección de portón 5 al realizar maniobra de giro en retroceso. No hubo peatones involucrados ni daños estructurales.",
      incidentDateTime: new Date("2026-10-08T17:30:00.000Z"),
      location: "Playón de Maniobras - Portón 5",
      area: "Logística Exterior",
      departmentId: deptYards.id,
      managerId: Number(manager.user.id),
      machineEquipment: "Autoelevador Diesel Toyota 3.0T",
      severityId: severityNm.id,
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
      isOffsite: true,
      createdBy: Number(hse.user.id),
      classifications: [classImpact.id],
      involvedEmployees: [Number(tm2.user.id)],
      involvedExternalPeople: [ext1.id],
      witnessEmployees: [Number(tm1.user.id)],
      witnessExternalPeople: [ext6.id],
      attachments: [],
    },
    {
      title: "26.10.04_TBAR(D1)T_001",
      type: "T",
      description:
        "Golpe en el antebrazo derecho con la compuerta de acceso interbloqueada al vencer el amortiguador neumático de retención durante una ronda de inspección de calidad.",
      incidentDateTime: new Date("2026-10-04T12:00:00.000Z"),
      location: "Cabina de Medición CMM",
      area: "Calidad",
      departmentId: deptMetrology.id,
      managerId: Number(manager.user.id),
      machineEquipment: "Máquina de Medición por Coordenadas Zeiss",
      severityId: severityD1.id,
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
      createdBy: Number(hse.user.id),
      classifications: [classImpact.id],
      involvedEmployees: [Number(tm3.user.id)],
      involvedExternalPeople: [ext4.id],
      witnessEmployees: [Number(tl.user.id)],
      witnessExternalPeople: [ext2.id],
      attachments: [file6.id],
    },
    {
      title: "26.09.29_TBAR(DISABILITY)T_001",
      type: "T",
      description:
        "Casi atrapamiento de extremidad superior en alimentador automático de prensa al intentar retirar una rebaba metálica sin bloquear la celda con candado LOTO personal. El sistema de cortinas ópticas detuvo el ciclo.",
      incidentDateTime: new Date("2026-09-29T18:50:00.000Z"),
      location: "Línea de Estampado Mayor",
      area: "Prensas",
      departmentId: deptStamping.id,
      managerId: Number(manager.user.id),
      machineEquipment: "Alimentador Automatizado de Chapa AL-01",
      severityId: severityDisability.id,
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
      createdBy: Number(hse.user.id),
      classifications: [classPinch.id],
      involvedEmployees: [Number(tm6.user.id)],
      involvedExternalPeople: [ext5.id],
      witnessEmployees: [Number(tm5.user.id)],
      witnessExternalPeople: [ext4.id],
      attachments: [],
    },
    {
      title: "26.09.22_TBAR(NM)T_001",
      type: "T",
      description:
        "Tropiezo con pasacables temporal instalado en el piso durante tareas de mantenimiento en el sector de subestación eléctrica. Sin lesiones constatadas.",
      incidentDateTime: new Date("2026-09-22T08:45:00.000Z"),
      location: "Subestación Eléctrica SE-02",
      area: "Mantenimiento General",
      departmentId: deptAuxServices.id,
      managerId: Number(manager.user.id),
      machineEquipment: "Tablero Eléctrico General de Distribución",
      severityId: severityNm.id,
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
      createdBy: Number(hse.user.id),
      classifications: [classSlip.id],
      involvedEmployees: [Number(tl.user.id)],
      involvedExternalPeople: [ext2.id],
      witnessEmployees: [Number(tm2.user.id)],
      witnessExternalPeople: [ext3.id],
      attachments: [],
    },
    {
      title: "26.09.15_TBAR(FATAL)E_001",
      type: "E",
      description:
        "Fuga repentina de vapor a alta presión en tubería de suministro aéreo en playón de descarga externa mientras camión cisterna efectuaba maniobra de desacople. Evacuación preventiva inmediata.",
      incidentDateTime: new Date("2026-09-15T11:15:00.000Z"),
      location: "Playón de Descarga de Combustibles",
      area: "Servicios de Planta",
      departmentId: deptEnergyFluids.id,
      managerId: Number(manager.user.id),
      machineEquipment: "Caldera Industrial y Red de Vapor V-12",
      severityId: severityDisability.id,
      shopAxisId: shopLogistics.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryNone.id,
      yokotenRankId: yokotenPlant.id,
      employmentTypeId: empContractor.id,
      workFrequencyId: freqOccasional.id,
      jobTypeId: jobTechnician.id,
      workstationName: "Plataforma de Descarga #1",
      isGrabable: true,
      isPrivacyCase: false,
      isOffsite: true,
      createdBy: Number(hse.user.id),
      classifications: [classThermal.id],
      involvedEmployees: [Number(tm2.user.id)],
      involvedExternalPeople: [ext1.id, ext5.id],
      witnessEmployees: [Number(tl.user.id)],
      witnessExternalPeople: [ext6.id],
      attachments: [file8.id],
    },
    {
      title: "26.09.10_TBAR(D1)E_001",
      type: "E",
      description:
        "Colisión a baja velocidad entre transporte de proveedor logístico y contenedor de residuos fuera de instalaciones. (Anulado del registro activo fabril por haber ocurrido fuera del predio fabril bajo jurisdicción comunal).",
      incidentDateTime: new Date("2026-09-10T14:20:00.000Z"),
      location: "Ruta de Enlace Portón 3 a Colectora",
      area: "Acceso Perimetral",
      departmentId: deptExtLogistics.id,
      managerId: Number(manager.user.id),
      machineEquipment: "Camión de Carga Pesada Mercedes Benz",
      severityId: severityD1.id,
      shopAxisId: shopLogistics.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryNone.id,
      yokotenRankId: yokotenArea.id,
      employmentTypeId: empContractor.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobForklift.id,
      workstationName: "Colectora Acceso Sur",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: true,
      createdBy: Number(hse.user.id),
      deletedAt: new Date("2026-09-11T09:30:00.000Z"),
      deletedBy: Number(manager.user.id),
      classifications: [classImpact.id],
      involvedEmployees: [Number(tm2.user.id)],
      involvedExternalPeople: [ext1.id],
      witnessEmployees: [Number(tm3.user.id)],
      witnessExternalPeople: [ext6.id],
      attachments: [],
    },
    {
      title: "26.09.05_TBAR(NM)E_001",
      type: "E",
      description:
        "Reporte preliminar por emanación de vapores en cabina de mezcla de pintura. (Eliminado del sistema tras comprobarse que se trataba de una prueba programada de extracción previamente aprobada y no un incidente real).",
      incidentDateTime: new Date("2026-09-05T16:00:00.000Z"),
      location: "Laboratorio de Mezcla de Tintas",
      area: "Pintura",
      departmentId: deptChemLab.id,
      managerId: Number(manager.user.id),
      machineEquipment: "Campana Extractora de Gases CE-04",
      severityId: severityNm.id,
      shopAxisId: shopPainting.id,
      operationProcedureId: procNonStandard.id,
      workClassificationId: workNonRoutine.id,
      degreeOfInjuryId: injuryNone.id,
      yokotenRankId: yokotenWorkstation.id,
      employmentTypeId: empContractor.id,
      workFrequencyId: freqWeekly.id,
      jobTypeId: jobOperator.id,
      workstationName: "Cabina de Formulación Química",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      createdBy: Number(hse.user.id),
      deletedAt: new Date("2026-09-06T12:00:00.000Z"),
      deletedBy: Number(hse.user.id),
      classifications: [classChemical.id],
      involvedEmployees: [Number(tm1.user.id)],
      involvedExternalPeople: [ext3.id],
      witnessEmployees: [Number(tm6.user.id)],
      witnessExternalPeople: [ext2.id],
      attachments: [],
    },
  ];

  for (const incident of incidentsData) {
    const {
      classifications,
      involvedEmployees,
      involvedExternalPeople,
      witnessEmployees,
      witnessExternalPeople,
      attachments,
      deletedAt,
      deletedBy,
      ...incidentData
    } = incident;

    const existing = await prisma.incident.findFirst({
      where: { title: incident.title },
    });

    if (existing) {
      await prisma.incident.delete({
        where: { id: existing.id },
      });
    }

    await prisma.incident.create({
      data: {
        ...incidentData,
        deletedAt,
        deletedBy,
        classifications: {
          connect: classifications.map((id) => ({ id })),
        },
        involvedEmployees: {
          connect: involvedEmployees.map((id) => ({ id })),
        },
        involvedExternalPeople: {
          connect: involvedExternalPeople.map((id) => ({ id })),
        },
        witnessEmployees: {
          connect: witnessEmployees.map((id) => ({ id })),
        },
        witnessExternalPeople: {
          connect: witnessExternalPeople.map((id) => ({ id })),
        },
        attachments: {
          connect: attachments.map((id) => ({ id })),
        },
      },
      include: {
        classifications: true,
        involvedEmployees: true,
        involvedExternalPeople: true,
        witnessEmployees: true,
        witnessExternalPeople: true,
        attachments: true,
      },
    });

    console.log(`Incidente creado: ${incident.title}`);
  }

  // 16. Colección de Observaciones Rápidas
  const quickObservationsData = [
    {
      code: "OBS-2026-0001",
      reporterId: Number(tm1.user.id),
      departmentId: deptChassis.id,
      specificArea: "Línea de Bastidores - Pasillo 3",
      potentialHarmId: harmSlip.id,
      status: "pendiente",
      reviewedAt: null,
      reviewedBy: null,
      description:
        "Mancha de aceite hidráulico en el suelo cerca del manipulador neumático PM-02. Riesgo de resbalón y caída para operarios de la línea.",
      createdAt: new Date("2026-11-10T09:15:00.000Z"),
    },
    {
      code: "OBS-2026-0002",
      reporterId: Number(tl.user.id),
      departmentId: deptPresses.id,
      specificArea: "Prensa Tándem 800T - Lateral Izquierdo",
      potentialHarmId: harmPinch.id,
      status: "aprobado",
      reviewedAt: new Date("2026-11-09T16:00:00.000Z"),
      reviewedBy: Number(tm1.user.id),
      description:
        "Falta de guarda protectora en el sensor de fin de carrera del carro alimentador. Puede provocar atrapamiento si se interviene con la máquina energizada.",
      createdAt: new Date("2026-11-09T14:30:00.000Z"),
    },
    {
      code: "OBS-2026-0003",
      reporterId: Number(tm2.user.id),
      departmentId: deptWarehouses.id,
      specificArea: "Rack F-04 a F-08",
      potentialHarmId: harmImpact.id,
      status: "pendiente",
      reviewedAt: null,
      reviewedBy: null,
      description:
        "Pallet de piezas estampadas sobresale 30 cm hacia el carril de circulación de autoelevadores, limitando el radio de giro seguro.",
      createdAt: new Date("2026-11-08T11:00:00.000Z"),
    },
    {
      code: "OBS-2026-0004",
      reporterId: Number(tm3.user.id),
      departmentId: deptColor.id,
      specificArea: "Cabina de Pintura #2 - Acceso Norte",
      potentialHarmId: harmChemical.id,
      status: "pendiente",
      reviewedAt: null,
      reviewedBy: null,
      description:
        "Lavaojos de emergencia con presión insuficiente y sin precinto de inspección mensual vigente. Requiere revisión de caudal y mantenimiento.",
      createdAt: new Date("2026-11-07T16:20:00.000Z"),
    },
    {
      code: "OBS-2026-0005",
      reporterId: Number(tm5.user.id),
      departmentId: deptWelding.id,
      specificArea: "Celda Robótica CR-03",
      potentialHarmId: harmThermal.id,
      status: "aprobado",
      reviewedAt: new Date("2026-11-06T14:15:00.000Z"),
      reviewedBy: Number(tm1.user.id),
      description:
        "Cortina de protección contra destello de soldadura rota en el vértice superior, permitiendo proyección de chispas hacia el pasillo peatonal.",
      createdAt: new Date("2026-11-06T10:45:00.000Z"),
    },
    {
      code: "OBS-2026-0006",
      reporterId: Number(tm6.user.id),
      departmentId: deptPowertrain.id,
      specificArea: "Puesto 03 - Premontaje Alternador",
      potentialHarmId: harmErgonomic.id,
      status: "pendiente",
      reviewedAt: null,
      reviewedBy: null,
      description:
        "Dispositivo balancín descalibrado; el operario debe realizar fuerza excesiva (aprox. 18 kg) en flexión continua para manipular la pieza.",
      createdAt: new Date("2026-11-05T13:10:00.000Z"),
    },
    {
      code: "OBS-2026-0007",
      reporterId: Number(tl.user.id),
      departmentId: deptAuxServices.id,
      specificArea: "Subestación Eléctrica SE-02",
      potentialHarmId: harmElectric.id,
      status: "rechazado",
      reviewedAt: new Date("2026-11-04T11:00:00.000Z"),
      reviewedBy: Number(tl.user.id),
      description:
        "Cables temporales en el suelo sin canaleta de protección ni señalización de peligro eléctrico tras la reparación de luminarias.",
      createdAt: new Date("2026-11-04T08:50:00.000Z"),
    },
    {
      code: "OBS-2026-0008",
      reporterId: Number(tm1.user.id),
      departmentId: deptTrimFinal.id,
      specificArea: "Estación 21 - Bahía Posterior",
      potentialHarmId: harmCut.id,
      status: "aprobado",
      reviewedAt: new Date("2026-11-04T09:30:00.000Z"),
      reviewedBy: Number(tl.user.id),
      description:
        "Rebabas afiladas en bordes de los perfiles metálicos recién recibidos de proveedor antes del ensamble. Riesgo de corte en manipulación con guantes estándar.",
      createdAt: new Date("2026-11-03T15:40:00.000Z"),
    },
    {
      code: "OBS-2026-0009",
      reporterId: Number(tm2.user.id),
      departmentId: deptYards.id,
      specificArea: "Portón 5 - Ingreso de Proveedores",
      potentialHarmId: harmImpact.id,
      status: "pendiente",
      reviewedAt: null,
      reviewedBy: null,
      description:
        "Espejo parabólico de punto ciego roto en el cruce de autoelevadores con peatones hacia el comedor de planta.",
      createdAt: new Date("2026-11-02T12:00:00.000Z"),
    },
  ];

  for (const obs of quickObservationsData) {
    const existing = await prisma.quickObservation.findFirst({
      where: { code: obs.code },
    });

    if (existing) {
      await prisma.quickObservation.delete({
        where: { id: existing.id },
      });
    }

    await prisma.quickObservation.create({
      data: obs,
    });

    console.log(`Observación rápida creada: ${obs.code}`);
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
