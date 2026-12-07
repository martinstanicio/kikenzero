import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

async function main() {
  console.log("Iniciando seed de datos...");

  // 1. Limpieza total de tablas previas en orden de dependencias
  console.log("Limpiando tablas de la base de datos...");
  await prisma.actionState.deleteMany();
  await prisma.actionVersion.deleteMany();
  await prisma.action.deleteMany();
  await prisma.bosEvaluationItem.deleteMany();
  await prisma.bosEvaluation.deleteMany();
  await prisma.bosTemplateItem.deleteMany();
  await prisma.bosTemplateVersion.deleteMany();
  await prisma.bosTemplate.deleteMany();
  await prisma.quickObservation.deleteMany();
  await prisma.incidentVersion.deleteMany();
  await prisma.incident.deleteMany();
  await prisma.file.deleteMany();
  await prisma.session.deleteMany();
  await prisma.account.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.externalPersonVersion.deleteMany();
  await prisma.departmentVersion.deleteMany();
  await prisma.shopAxisVersion.deleteMany();
  await prisma.operationProcedureVersion.deleteMany();
  await prisma.workClassificationVersion.deleteMany();
  await prisma.degreeOfInjuryVersion.deleteMany();
  await prisma.yokotenRankVersion.deleteMany();
  await prisma.employmentTypeVersion.deleteMany();
  await prisma.workFrequencyVersion.deleteMany();
  await prisma.jobTypeVersion.deleteMany();
  await prisma.classificationVersion.deleteMany();
  await prisma.severityVersion.deleteMany();
  await prisma.potentialHarmVersion.deleteMany();
  await prisma.injuryConsequenceVersion.deleteMany();
  await prisma.personalProtectiveEquipmentVersion.deleteMany();
  await prisma.corporateSafetyProgramVersion.deleteMany();
  await prisma.employee.deleteMany();
  await prisma.role.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.externalPerson.deleteMany();
  await prisma.department.deleteMany();
  await prisma.severity.deleteMany();
  await prisma.shopAxis.deleteMany();
  await prisma.operationProcedure.deleteMany();
  await prisma.workClassification.deleteMany();
  await prisma.degreeOfInjury.deleteMany();
  await prisma.yokotenRank.deleteMany();
  await prisma.employmentType.deleteMany();
  await prisma.workFrequency.deleteMany();
  await prisma.jobType.deleteMany();
  await prisma.classification.deleteMany();
  await prisma.potentialHarm.deleteMany();
  await prisma.verification.deleteMany();

  console.log("Tablas limpiadas exitosamente.");

  // Helper para crear empleados utilizando Better Auth y asignando su rol
  async function createEmployee(data: {
    name: string;
    email: string;
    username: string; // legajo numérico en formato string
    password: string;
    position: string;
    organizationalUnit: string;
    role: string;
    supervisorId?: number;
  }) {
    const { role, supervisorId, ...signUpBody } = data;

    let resolvedSupervisorId = supervisorId;

    if (resolvedSupervisorId === undefined) {
      const [{ nextId }] = await prisma.$queryRaw<{ nextId: number }[]>`
        SELECT CASE
          WHEN last_value IS NULL THEN CAST(seed_value AS INT)
          ELSE CAST(last_value AS INT) + CAST(increment_value AS INT)
        END AS nextId
        FROM sys.identity_columns
        WHERE object_id = OBJECT_ID(N'dbo.EMPLEADO')
      `;
      resolvedSupervisorId = nextId;
    }

    const res = await auth.api.signUpEmail({
      body: {
        ...signUpBody,
        supervisorId: resolvedSupervisorId,
      },
    });
    const employeeId = Number(res.user.id);

    const updated = await prisma.employee.update({
      where: { id: employeeId },
      data: {
        role,
        ...(supervisorId === undefined && resolvedSupervisorId !== employeeId
          ? { supervisorId: employeeId }
          : {}),
      },
    });

    return updated;
  }

  // 2. Creación de Empleados (orden jerárquico top-down)
  console.log("Creando empleados...");

  // Gerencia
  const manager1 = await createEmployee({
    name: "Lewis Hamilton",
    email: "lewis.hamilton@tbar-test.com",
    username: "4",
    password: "12345678",
    position: "Gerente de Planta",
    organizationalUnit: "Gerencia General",
    role: "management",
  });

  const manager2 = await createEmployee({
    name: "Fernando Alonso",
    email: "fernando.alonso@tbar-test.com",
    username: "5",
    password: "12345678",
    position: "Gerente de Operaciones",
    organizationalUnit: "Gerencia de Operaciones",
    role: "management",
    supervisorId: manager1.id,
  });

  // Admin (Max Verstappen)
  const _adminUser = await createEmployee({
    name: "Max Verstappen",
    email: "max.verstappen@tbar-test.com",
    username: "3",
    password: "12345678",
    position: "Administrador de Sistemas HSE",
    organizationalUnit: "Sistemas",
    role: "admin",
    supervisorId: manager1.id,
  });

  // HSE
  const hse1 = await createEmployee({
    name: "Matias Anselmo",
    email: "matias.anselmo@tbar-test.com",
    username: "1",
    password: "12345678",
    position: "Especialista HSE",
    organizationalUnit: "Seguridad e Higiene",
    role: "hse",
    supervisorId: manager1.id,
  });

  const hse2 = await createEmployee({
    name: "Martin Stanicio",
    email: "martin.stanicio@tbar-test.com",
    username: "2",
    password: "12345678",
    position: "Pasante DX",
    organizationalUnit: "Seguridad e Higiene",
    role: "hse",
    supervisorId: hse1.id,
  });

  // Group Leaders (GL)
  const gl1 = await createEmployee({
    name: "Carlos Sainz",
    email: "carlos.sainz@tbar-test.com",
    username: "9",
    password: "12345678",
    position: "Group Leader Ensamble y Despacho",
    organizationalUnit: "Ensamblaje",
    role: "gl",
    supervisorId: manager2.id,
  });

  const gl2 = await createEmployee({
    name: "Oscar Piastri",
    email: "oscar.piastri@tbar-test.com",
    username: "10",
    password: "12345678",
    position: "Group Leader Puertas y Asientos",
    organizationalUnit: "Door",
    role: "gl",
    supervisorId: manager2.id,
  });

  // Team Leaders (TL)
  const tl1 = await createEmployee({
    name: "Charles Leclerc",
    email: "charles.leclerc@tbar-test.com",
    username: "6",
    password: "12345678",
    position: "Team Leader Ensamble",
    organizationalUnit: "Ensamblaje",
    role: "tl",
    supervisorId: gl1.id,
  });

  const tl2 = await createEmployee({
    name: "Lando Norris",
    email: "lando.norris@tbar-test.com",
    username: "7",
    password: "12345678",
    position: "Team Leader Welding",
    organizationalUnit: "Welding",
    role: "tl",
    supervisorId: gl1.id,
  });

  const tl3 = await createEmployee({
    name: "George Russell",
    email: "george.russell@tbar-test.com",
    username: "8",
    password: "12345678",
    position: "Team Leader Inyectora",
    organizationalUnit: "Inyectora",
    role: "tl",
    supervisorId: gl2.id,
  });

  // Team Members (TM)
  const tm1 = await createEmployee({
    name: "Franco Colapinto",
    email: "franco.colapinto@tbar-test.com",
    username: "11",
    password: "12345678",
    position: "Operario de Producción",
    organizationalUnit: "Ensamblaje",
    role: "tm",
    supervisorId: tl1.id,
  });

  const tm2 = await createEmployee({
    name: "Pierre Gasly",
    email: "pierre.gasly@tbar-test.com",
    username: "12",
    password: "12345678",
    position: "Técnico de Mantenimiento",
    organizationalUnit: "Mantenimiento",
    role: "tm",
    supervisorId: tl2.id,
  });

  const tm3 = await createEmployee({
    name: "Esteban Ocon",
    email: "esteban.ocon@tbar-test.com",
    username: "13",
    password: "12345678",
    position: "Operario de Soldadura",
    organizationalUnit: "Welding",
    role: "tm",
    supervisorId: tl2.id,
  });

  const tm4 = await createEmployee({
    name: "Alex Albon",
    email: "alex.albon@tbar-test.com",
    username: "14",
    password: "12345678",
    position: "Conductor de Autoelevador",
    organizationalUnit: "Despacho",
    role: "tm",
    supervisorId: gl1.id,
  });

  const tm5 = await createEmployee({
    name: "Nico Hulkenberg",
    email: "nico.hulkenberg@tbar-test.com",
    username: "15",
    password: "12345678",
    position: "Operario Inyectora",
    organizationalUnit: "Inyectora",
    role: "tm",
    supervisorId: tl3.id,
  });

  const tm6 = await createEmployee({
    name: "Yuki Tsunoda",
    email: "yuki.tsunoda@tbar-test.com",
    username: "16",
    password: "12345678",
    position: "Inspector de Calidad",
    organizationalUnit: "Calidad",
    role: "tm",
    supervisorId: manager2.id,
  });

  const tm7 = await createEmployee({
    name: "Lance Stroll",
    email: "lance.stroll@tbar-test.com",
    username: "17",
    password: "12345678",
    position: "Operario Headliner",
    organizationalUnit: "Headliner",
    role: "tm",
    supervisorId: tl1.id,
  });

  const tm8 = await createEmployee({
    name: "Liam Lawson",
    email: "liam.lawson@tbar-test.com",
    username: "18",
    password: "12345678",
    position: "Operario Puertas",
    organizationalUnit: "Door",
    role: "tm",
    supervisorId: gl2.id,
  });

  const tm9 = await createEmployee({
    name: "Gabriel Bortoleto",
    email: "gabriel.bortoleto@tbar-test.com",
    username: "19",
    password: "12345678",
    position: "Operario Asientos",
    organizationalUnit: "Seat",
    role: "tm",
    supervisorId: gl2.id,
  });

  const tm10 = await createEmployee({
    name: "Oliver Bearman",
    email: "oliver.bearman@tbar-test.com",
    username: "20",
    password: "12345678",
    position: "Operario PC",
    organizationalUnit: "PC",
    role: "tm",
    supervisorId: tl3.id,
  });

  // 3. Personas Externas (6 jugadores de la selección argentina)
  console.log("Creando personas externas...");
  const ext1 = await prisma.externalPerson.create({
    data: {
      versions: {
        create: {
          name: "Lionel Messi",
          phone: "+54 9 11 1010-1010",
          email: "lionel.messi@proveedor.com",
          notes: "Auditor técnico contratista principal",
          active: true,
          updatedBy: hse1.id,
        },
      },
    },
  });

  const ext2 = await prisma.externalPerson.create({
    data: {
      versions: {
        create: {
          name: "Rodrigo De Paul",
          phone: "+54 9 11 2020-2020",
          email: "rodrigo.depaul@servicios.com",
          notes: "Especialista técnico de motores externos",
          active: true,
          updatedBy: hse1.id,
        },
      },
    },
  });

  const ext3 = await prisma.externalPerson.create({
    data: {
      versions: {
        create: {
          name: "Emiliano Martínez",
          phone: "+54 9 11 3030-3030",
          email: "emiliano.martinez@logistica.com",
          notes: "Chofer transportista de carga pesada",
          active: true,
          updatedBy: hse1.id,
        },
      },
    },
  });

  const ext4 = await prisma.externalPerson.create({
    data: {
      versions: {
        create: {
          name: "Julián Álvarez",
          phone: "+54 9 11 4040-4040",
          email: "julian.alvarez@auditoria.com",
          notes: "Inspector externo de aseguramiento de calidad",
          active: true,
          updatedBy: hse1.id,
        },
      },
    },
  });

  const ext5 = await prisma.externalPerson.create({
    data: {
      versions: {
        create: {
          name: "Lautaro Martínez",
          phone: "+54 9 11 5050-5050",
          email: "lautaro.martinez@mantenimiento.com",
          notes: "Contratista de mantenimiento de prensas e inyectoras",
          active: true,
          updatedBy: hse1.id,
        },
      },
    },
  });

  const ext6 = await prisma.externalPerson.create({
    data: {
      versions: {
        create: {
          name: "Ángel Di María",
          phone: "+54 9 11 6060-6060",
          email: "angel.dimaria@instalaciones.com",
          notes: "Contratista de infraestructura edilicia y montaje",
          active: true,
          updatedBy: hse1.id,
        },
      },
    },
  });

  // 4. Tablas maestras
  console.log("Creando datos maestros...");

  // Shop axes (welding, inyectora, ensamblaje, despacho)
  const shopWelding = await prisma.shopAxis.create({
    data: { versions: { create: { name: "Welding", active: true, updatedBy: hse1.id } } },
  });
  const shopInyectora = await prisma.shopAxis.create({
    data: { versions: { create: { name: "Inyectora", active: true, updatedBy: hse1.id } } },
  });
  const shopEnsamblaje = await prisma.shopAxis.create({
    data: { versions: { create: { name: "Ensamblaje", active: true, updatedBy: hse1.id } } },
  });
  const shopDespacho = await prisma.shopAxis.create({
    data: { versions: { create: { name: "Despacho", active: true, updatedBy: hse1.id } } },
  });

  // Work classifications (trabajo rutinario, trabajo no rutinario, mantenimiento)
  const workRoutine = await prisma.workClassification.create({
    data: {
      versions: { create: { name: "Trabajo rutinario", active: true, updatedBy: hse1.id } },
    },
  });
  const workNonRoutine = await prisma.workClassification.create({
    data: {
      versions: { create: { name: "Trabajo no rutinario", active: true, updatedBy: hse1.id } },
    },
  });
  const workMaintenance = await prisma.workClassification.create({
    data: { versions: { create: { name: "Mantenimiento", active: true, updatedBy: hse1.id } } },
  });

  // Degree of injury (sin lesión, lesión leve, lesión crónica, lesión inhabilidate)
  const injuryNone = await prisma.degreeOfInjury.create({
    data: { versions: { create: { name: "Sin lesión", active: true, updatedBy: hse1.id } } },
  });
  const injuryMinor = await prisma.degreeOfInjury.create({
    data: { versions: { create: { name: "Lesión leve", active: true, updatedBy: hse1.id } } },
  });
  const injuryChronic = await prisma.degreeOfInjury.create({
    data: { versions: { create: { name: "Lesión crónica", active: true, updatedBy: hse1.id } } },
  });
  const injuryDisabling = await prisma.degreeOfInjury.create({
    data: {
      versions: { create: { name: "Lesión inhabilidate", active: true, updatedBy: hse1.id } },
    },
  });

  // Yokoten ranks (mismo puesto, misma línea, planta completa, otras plantas)
  const yokotenStation = await prisma.yokotenRank.create({
    data: { versions: { create: { name: "Mismo puesto", active: true, updatedBy: hse1.id } } },
  });
  const yokotenLine = await prisma.yokotenRank.create({
    data: { versions: { create: { name: "Misma línea", active: true, updatedBy: hse1.id } } },
  });
  const yokotenPlant = await prisma.yokotenRank.create({
    data: { versions: { create: { name: "Planta completa", active: true, updatedBy: hse1.id } } },
  });
  const yokotenOtherPlants = await prisma.yokotenRank.create({
    data: { versions: { create: { name: "Otras plantas", active: true, updatedBy: hse1.id } } },
  });

  // Tipos de empleo (tiempo completo, contrato)
  const empFullTime = await prisma.employmentType.create({
    data: { versions: { create: { name: "Tiempo completo", active: true, updatedBy: hse1.id } } },
  });
  const empContract = await prisma.employmentType.create({
    data: { versions: { create: { name: "Contrato", active: true, updatedBy: hse1.id } } },
  });

  // Frecuencia de trabajo (diaria, semanal, mensual, ocasional)
  const freqDaily = await prisma.workFrequency.create({
    data: { versions: { create: { name: "Diaria", active: true, updatedBy: hse1.id } } },
  });
  const freqWeekly = await prisma.workFrequency.create({
    data: { versions: { create: { name: "Semanal", active: true, updatedBy: hse1.id } } },
  });
  const freqMonthly = await prisma.workFrequency.create({
    data: { versions: { create: { name: "Mensual", active: true, updatedBy: hse1.id } } },
  });
  const freqOccasional = await prisma.workFrequency.create({
    data: { versions: { create: { name: "Ocasional", active: true, updatedBy: hse1.id } } },
  });

  // Tipos de trabajo (operario de producción, técnico en mantenimiento, conductor de autoelevador, inspector de calidad)
  const jobProduction = await prisma.jobType.create({
    data: {
      versions: { create: { name: "Operario de producción", active: true, updatedBy: hse1.id } },
    },
  });
  const jobMaintenance = await prisma.jobType.create({
    data: {
      versions: { create: { name: "Técnico en mantenimiento", active: true, updatedBy: hse1.id } },
    },
  });
  const jobForklift = await prisma.jobType.create({
    data: {
      versions: { create: { name: "Conductor de autoelevador", active: true, updatedBy: hse1.id } },
    },
  });
  const jobQuality = await prisma.jobType.create({
    data: {
      versions: { create: { name: "Inspector de calidad", active: true, updatedBy: hse1.id } },
    },
  });

  // Clasificaciones: Stop-Six
  const stop1 = await prisma.classification.create({
    data: {
      versions: {
        create: {
          name: "Aparatos en movimiento / Atrapamiento",
          active: true,
          updatedBy: hse1.id,
        },
      },
    },
  });
  const stop2 = await prisma.classification.create({
    data: { versions: { create: { name: "Caída de altura", active: true, updatedBy: hse1.id } } },
  });
  const stop3 = await prisma.classification.create({
    data: {
      versions: {
        create: {
          name: "Contacto con vehículos / autoelevadores",
          active: true,
          updatedBy: hse1.id,
        },
      },
    },
  });
  const stop4 = await prisma.classification.create({
    data: {
      versions: { create: { name: "Contacto eléctrico", active: true, updatedBy: hse1.id } },
    },
  });
  const stop5 = await prisma.classification.create({
    data: { versions: { create: { name: "Contacto térmico", active: true, updatedBy: hse1.id } } },
  });
  const stop6 = await prisma.classification.create({
    data: {
      versions: {
        create: { name: "Caída de objetos pesados", active: true, updatedBy: hse1.id },
      },
    },
  });

  // Daños potenciales (atrapamiento, caída al mismo nivel, quemadura, golpe, corte)
  const harmTrap = await prisma.potentialHarm.create({
    data: {
      versions: { create: { description: "Atrapamiento", active: true, updatedBy: hse1.id } },
    },
  });
  const harmFall = await prisma.potentialHarm.create({
    data: {
      versions: {
        create: { description: "Caída al mismo nivel", active: true, updatedBy: hse1.id },
      },
    },
  });
  const harmBurn = await prisma.potentialHarm.create({
    data: { versions: { create: { description: "Quemadura", active: true, updatedBy: hse1.id } } },
  });
  const harmImpact = await prisma.potentialHarm.create({
    data: { versions: { create: { description: "Golpe", active: true, updatedBy: hse1.id } } },
  });
  const harmCut = await prisma.potentialHarm.create({
    data: { versions: { create: { description: "Corte", active: true, updatedBy: hse1.id } } },
  });

  // Departamentos (headliner, door, seat, calidad, pc)
  const deptHeadliner = await prisma.department.create({
    data: {
      versions: {
        create: { code: "HEADLINER", name: "Headliner", active: true, updatedBy: hse1.id },
      },
    },
  });
  const deptDoor = await prisma.department.create({
    data: {
      versions: { create: { code: "DOOR", name: "Door", active: true, updatedBy: hse1.id } },
    },
  });
  const deptSeat = await prisma.department.create({
    data: {
      versions: { create: { code: "SEAT", name: "Seat", active: true, updatedBy: hse1.id } },
    },
  });
  const deptCalidad = await prisma.department.create({
    data: {
      versions: { create: { code: "CALIDAD", name: "Calidad", active: true, updatedBy: hse1.id } },
    },
  });
  const deptPc = await prisma.department.create({
    data: {
      versions: { create: { code: "PC", name: "PC", active: true, updatedBy: hse1.id } },
    },
  });

  // Severities requeridos
  const _sevFatal = await prisma.severity.create({
    data: {
      versions: {
        create: {
          code: "FATAL",
          name: "Fatal",
          color: "catastrophic",
          active: true,
          updatedBy: hse1.id,
        },
      },
    },
  });
  const _sevDisability = await prisma.severity.create({
    data: {
      versions: {
        create: {
          code: "DISABILITY",
          name: "Discapacidad",
          color: "catastrophic",
          active: true,
          updatedBy: hse1.id,
        },
      },
    },
  });
  const sevLtc = await prisma.severity.create({
    data: {
      versions: {
        create: {
          code: "LTC",
          name: "Caso con Tiempo Perdido",
          color: "critical",
          active: true,
          updatedBy: hse1.id,
        },
      },
    },
  });
  const sevD1 = await prisma.severity.create({
    data: {
      versions: {
        create: {
          code: "D1",
          name: "Accidente con un día perdido",
          color: "critical",
          active: true,
          updatedBy: hse1.id,
        },
      },
    },
  });
  const sevD2 = await prisma.severity.create({
    data: {
      versions: {
        create: {
          code: "D2",
          name: "Accidente con múltiples días perdidos",
          color: "critical",
          active: true,
          updatedBy: hse1.id,
        },
      },
    },
  });
  const sevFa = await prisma.severity.create({
    data: {
      versions: {
        create: {
          code: "FA",
          name: "Primeros Auxilios",
          color: "moderate",
          active: true,
          updatedBy: hse1.id,
        },
      },
    },
  });
  const sevNm = await prisma.severity.create({
    data: {
      versions: {
        create: {
          code: "NM",
          name: "Casi Accidente",
          color: "warning",
          active: true,
          updatedBy: hse1.id,
        },
      },
    },
  });

  // Procedimientos de Operación
  const procStandard = await prisma.operationProcedure.create({
    data: {
      versions: { create: { name: "Operación estándar", active: true, updatedBy: hse1.id } },
    },
  });
  const procNonStandard = await prisma.operationProcedure.create({
    data: {
      versions: { create: { name: "Operación no estándar", active: true, updatedBy: hse1.id } },
    },
  });
  const procPreventive = await prisma.operationProcedure.create({
    data: {
      versions: { create: { name: "Mantenimiento preventivo", active: true, updatedBy: hse1.id } },
    },
  });
  const procCorrective = await prisma.operationProcedure.create({
    data: {
      versions: { create: { name: "Mantenimiento correctivo", active: true, updatedBy: hse1.id } },
    },
  });

  // 5. 10 Archivos (Files)
  console.log("Creando 10 archivos...");
  const file1 = await prisma.file.create({
    data: {
      name: "informe_investigacion_01.pdf",
      path: "/uploads/2026/01/informe_investigacion_01.pdf",
      mimeType: "application/pdf",
      createdBy: hse1.id,
    },
  });
  const file2 = await prisma.file.create({
    data: {
      name: "registro_fotografico_02.jpg",
      path: "/uploads/2026/02/registro_fotografico_02.jpg",
      mimeType: "image/jpeg",
      createdBy: hse2.id,
    },
  });
  const file3 = await prisma.file.create({
    data: {
      name: "acta_primeros_auxilios_03.pdf",
      path: "/uploads/2026/03/acta_primeros_auxilios_03.pdf",
      mimeType: "application/pdf",
      createdBy: hse1.id,
    },
  });
  const file4 = await prisma.file.create({
    data: {
      name: "inspeccion_seguridad_04.pdf",
      path: "/uploads/2026/04/inspeccion_seguridad_04.pdf",
      mimeType: "application/pdf",
      createdBy: hse2.id,
    },
  });
  const file5 = await prisma.file.create({
    data: {
      name: "analisis_causa_raiz_05.docx",
      path: "/uploads/2026/05/analisis_causa_raiz_05.docx",
      mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      createdBy: hse1.id,
    },
  });
  const file6 = await prisma.file.create({
    data: {
      name: "constancia_medica_06.pdf",
      path: "/uploads/2026/06/constancia_medica_06.pdf",
      mimeType: "application/pdf",
      createdBy: hse2.id,
    },
  });
  const file7 = await prisma.file.create({
    data: {
      name: "evidencia_maquina_07.png",
      path: "/uploads/2026/07/evidencia_maquina_07.png",
      mimeType: "image/png",
      createdBy: hse1.id,
    },
  });
  const file8 = await prisma.file.create({
    data: {
      name: "plan_accion_correctiva_08.xlsx",
      path: "/uploads/2026/08/plan_accion_correctiva_08.xlsx",
      mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      createdBy: hse2.id,
    },
  });
  const file9 = await prisma.file.create({
    data: {
      name: "auditoria_puesto_09.pdf",
      path: "/uploads/2026/09/auditoria_puesto_09.pdf",
      mimeType: "application/pdf",
      createdBy: hse1.id,
    },
  });
  const file10 = await prisma.file.create({
    data: {
      name: "informe_casi_accidente_10.docx",
      path: "/uploads/2026/10/informe_casi_accidente_10.docx",
      mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      createdBy: hse2.id,
    },
  });

  // 6. 14 Observaciones Rápidas (exactamente 4 pendientes y 10 revisadas)
  console.log("Creando 14 observaciones rápidas...");
  const quickObsData = [
    // 4 Pendientes
    {
      code: "OBS-2026-001",
      departmentId: deptHeadliner.id,
      area: "Línea de Ensamble Final - Puesto 3",
      potentialHarms: [harmTrap.id],
      description:
        "Protección plástica de rodillos presenta juego excesivo y riesgo de atrapamiento al pasar carrocería.",
      status: "pendiente",
      reviewedAt: null,
      reviewedBy: null,
      createdAt: new Date("2026-01-15T08:30:00.000Z"),
      createdBy: tm1.id,
    },
    {
      code: "OBS-2026-002",
      departmentId: deptDoor.id,
      area: "Celda de Soldadura Robotizada 2",
      potentialHarms: [harmBurn.id],
      description:
        "Chisporroteo persistente por descalibración de electrodo que escapa de la cortina de protección.",
      status: "pendiente",
      reviewedAt: null,
      reviewedBy: null,
      createdAt: new Date("2026-02-10T11:15:00.000Z"),
      createdBy: tm3.id,
    },
    {
      code: "OBS-2026-003",
      departmentId: deptPc.id,
      area: "Pasillo central de Despacho y Logística",
      potentialHarms: [harmFall.id],
      description:
        "Derrame de aceite hidráulico de autoelevador sin delimitar en zona de tránsito peatonal.",
      status: "pendiente",
      reviewedAt: null,
      reviewedBy: null,
      createdAt: new Date("2026-03-05T14:20:00.000Z"),
      createdBy: tm4.id,
    },
    {
      code: "OBS-2026-004",
      departmentId: deptDoor.id,
      area: "Inyectora KraussMaffei N° 4",
      potentialHarms: [harmImpact.id],
      description:
        "Bandeja de descarga de piezas plásticas trabada vibra con riesgo de caída de piezas sobre el operario.",
      status: "pendiente",
      reviewedAt: null,
      reviewedBy: null,
      createdAt: new Date("2026-04-18T09:45:00.000Z"),
      createdBy: tm5.id,
    },
    // 10 Revisadas
    {
      code: "OBS-2026-005",
      departmentId: deptSeat.id,
      area: "Montaje de asientos traseros",
      potentialHarms: [harmCut.id],
      description: "Rebaba filosa en bastidor metálico de soporte antes del tapizado.",
      status: "aprobado",
      reviewedAt: new Date("2026-05-02T16:00:00.000Z"),
      reviewedBy: hse1.id,
      createdAt: new Date("2026-04-29T10:00:00.000Z"),
      createdBy: tm2.id,
    },
    {
      code: "OBS-2026-006",
      departmentId: deptCalidad.id,
      area: "Túnel de Inspección de Pintura y Calidad",
      potentialHarms: [harmImpact.id],
      description: "Luminaria LED auxiliar con anclaje flojo sobre zona de paso de vehículos.",
      status: "aprobado",
      reviewedAt: new Date("2026-05-18T10:30:00.000Z"),
      reviewedBy: hse2.id,
      createdAt: new Date("2026-05-15T09:00:00.000Z"),
      createdBy: tm6.id,
    },
    {
      code: "OBS-2026-007",
      departmentId: deptHeadliner.id,
      area: "Prensa de Moldeado de Headliner",
      potentialHarms: [harmBurn.id],
      description: "Aislación térmica desgastada en cañería de vapor superior de moldeado.",
      status: "aprobado",
      reviewedAt: new Date("2026-06-03T11:00:00.000Z"),
      reviewedBy: hse1.id,
      createdAt: new Date("2026-06-01T08:00:00.000Z"),
      createdBy: tm7.id,
    },
    {
      code: "OBS-2026-008",
      departmentId: deptDoor.id,
      area: "Línea de subensamble de Puertas Izquierdas",
      potentialHarms: [harmTrap.id],
      description: "Sensor fotoeléctrico de la engrapadora desalineado periódicamente.",
      status: "rechazado",
      reviewedAt: new Date("2026-06-25T15:00:00.000Z"),
      reviewedBy: hse2.id,
      createdAt: new Date("2026-06-22T13:30:00.000Z"),
      createdBy: tm8.id,
    },
    {
      code: "OBS-2026-009",
      departmentId: deptSeat.id,
      area: "Banco de armado de estructuras de asiento",
      potentialHarms: [harmCut.id],
      description: "Herramienta neumática de corte con gatillo trabado en posición de avance.",
      status: "aprobado",
      reviewedAt: new Date("2026-07-12T09:30:00.000Z"),
      reviewedBy: hse1.id,
      createdAt: new Date("2026-07-10T07:45:00.000Z"),
      createdBy: tm9.id,
    },
    {
      code: "OBS-2026-010",
      departmentId: deptPc.id,
      area: "Almacén logístico de piezas PC",
      potentialHarms: [harmFall.id],
      description: "Pallet con esquineros deteriorados inclinado en rack de nivel 2.",
      status: "aprobado",
      reviewedAt: new Date("2026-08-05T14:00:00.000Z"),
      reviewedBy: hse2.id,
      createdAt: new Date("2026-08-03T11:20:00.000Z"),
      createdBy: tm10.id,
    },
    {
      code: "OBS-2026-011",
      departmentId: deptHeadliner.id,
      area: "Mesa de encolado térmico Headliner",
      potentialHarms: [harmBurn.id],
      description: "Manguera dosificadora de adhesivo caliente con fisura incipiente en empalme.",
      status: "aprobado",
      reviewedAt: new Date("2026-09-02T16:30:00.000Z"),
      reviewedBy: hse1.id,
      createdAt: new Date("2026-08-30T10:15:00.000Z"),
      createdBy: tm1.id,
    },
    {
      code: "OBS-2026-012",
      departmentId: deptDoor.id,
      area: "Cabina de pulido de soldadura",
      potentialHarms: [harmTrap.id],
      description: "Falta tope de seguridad en brazo basculante de sujeción neumática.",
      status: "rechazado",
      reviewedAt: new Date("2026-09-22T11:45:00.000Z"),
      reviewedBy: hse2.id,
      createdAt: new Date("2026-09-20T12:00:00.000Z"),
      createdBy: tm3.id,
    },
    {
      code: "OBS-2026-013",
      departmentId: deptPc.id,
      area: "Dársena de carga y descarga 3",
      potentialHarms: [harmImpact.id],
      description: "Tope de goma para camiones arrancado, permitiendo golpe contra el muelle.",
      status: "aprobado",
      reviewedAt: new Date("2026-10-15T09:00:00.000Z"),
      reviewedBy: hse1.id,
      createdAt: new Date("2026-10-13T08:00:00.000Z"),
      createdBy: tm4.id,
    },
    {
      code: "OBS-2026-014",
      departmentId: deptCalidad.id,
      area: "Puesto de auditoría final de torque",
      potentialHarms: [harmFall.id],
      description: "Cables de torquímetros colgando en zona de circulación sin canaleta cobertora.",
      status: "aprobado",
      reviewedAt: new Date("2026-11-04T15:20:00.000Z"),
      reviewedBy: hse2.id,
      createdAt: new Date("2026-11-02T14:10:00.000Z"),
      createdBy: tm6.id,
    },
  ];

  for (const obs of quickObsData) {
    const { potentialHarms, ...data } = obs;

    await prisma.quickObservation.create({
      data: {
        ...data,
        potentialHarms: {
          connect: potentialHarms.map((id) => ({ id })),
        },
      },
    });
  }

  // 7. 61 Incidentes repartidos en todo 2026
  console.log("Creando 61 incidentes en todo 2026...");

  const incidentsData = [
    // --- 5 D1 / D2 / LTC ---
    // 1. LTC - Enero
    {
      code: "26.01.14_TBAR(LTC)T",
      type: "T",
      description:
        "Operario resbaló del estribo de ascenso del autoelevador sufriendo fractura en tobillo con tiempo perdido.",
      incidentDateTime: new Date("2026-01-14T08:30:00.000Z"),
      location: "Planta Principal - Bahía Logística A",
      area: "Zona Despacho",
      departmentId: deptPc.id,
      managerId: manager1.id,
      machineEquipment: "Autoelevador Toyota 8FGU25",
      severityId: sevLtc.id,
      shopAxisId: shopDespacho.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryDisabling.id,
      yokotenRankId: yokotenPlant.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobForklift.id,
      workstationName: "WS-DESP-01",
      isGrabable: true,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-01-14T08:30:00.000Z"),
      updatedBy: hse1.id,
      involvedEmployees: [tm4.id],
      involvedExternalPeople: [ext3.id],
      witnessEmployees: [tl1.id],
      witnessExternalPeople: [ext2.id],
      classifications: [stop3.id, stop2.id],
      attachments: [file1.id],
    },
    // 2. D1 - Febrero
    {
      code: "26.02.18_TBAR(D1)T",
      type: "T",
      description:
        "Dedo índice atrapado por cortina móvil de protección con fisura ósea y un día de reposo laboral.",
      incidentDateTime: new Date("2026-02-18T10:45:00.000Z"),
      location: "Planta Principal - Bahía B",
      area: "Sector Puertas",
      departmentId: deptDoor.id,
      managerId: manager2.id,
      machineEquipment: "Prensa Estampadora Komatsu 200T",
      severityId: sevD1.id,
      shopAxisId: shopEnsamblaje.id,
      operationProcedureId: procNonStandard.id,
      workClassificationId: workNonRoutine.id,
      degreeOfInjuryId: injuryChronic.id,
      yokotenRankId: yokotenLine.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqWeekly.id,
      jobTypeId: jobProduction.id,
      workstationName: "WS-DOOR-02",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-02-18T10:45:00.000Z"),
      updatedBy: hse2.id,
      involvedEmployees: [tm8.id, tm1.id],
      involvedExternalPeople: [],
      witnessEmployees: [gl2.id],
      witnessExternalPeople: [ext1.id],
      classifications: [stop1.id],
      attachments: [file5.id],
    },
    // 3. D2 - Mayo
    {
      code: "26.05.12_TBAR(D2)T",
      type: "T",
      description:
        "Contenedor apilado cedió golpeando la extremidad inferior del técnico durante traslado, causando múltiples días perdidos.",
      incidentDateTime: new Date("2026-05-12T14:15:00.000Z"),
      location: "Planta Principal - Bahía C",
      area: "Sector Asientos",
      departmentId: deptSeat.id,
      managerId: manager1.id,
      machineEquipment: "Transpaleta Eléctrica BT LPE200",
      severityId: sevD2.id,
      shopAxisId: shopEnsamblaje.id,
      operationProcedureId: procCorrective.id,
      workClassificationId: workMaintenance.id,
      degreeOfInjuryId: injuryDisabling.id,
      yokotenRankId: yokotenOtherPlants.id,
      employmentTypeId: empContract.id,
      workFrequencyId: freqMonthly.id,
      jobTypeId: jobMaintenance.id,
      workstationName: "WS-SEAT-03",
      isGrabable: true,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-05-12T14:15:00.000Z"),
      updatedBy: hse1.id,
      involvedEmployees: [tm2.id],
      involvedExternalPeople: [ext5.id],
      witnessEmployees: [tl2.id],
      witnessExternalPeople: [],
      classifications: [stop6.id],
      attachments: [file6.id, file8.id],
    },
    // 4. LTC - Agosto
    {
      code: "26.08.20_TBAR(LTC)T",
      type: "T",
      description:
        "Cable trifásico con aislación dañada generó descarga al contacto con la pinza, provocando derivación médica y baja laboral.",
      incidentDateTime: new Date("2026-08-20T11:00:00.000Z"),
      location: "Planta Principal - Bahía Welding D",
      area: "Celda Soldadura",
      departmentId: deptDoor.id,
      managerId: manager2.id,
      machineEquipment: "Equipo Soldadura MIG Fronius TPS500i",
      severityId: sevLtc.id,
      shopAxisId: shopWelding.id,
      operationProcedureId: procPreventive.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryDisabling.id,
      yokotenRankId: yokotenPlant.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobProduction.id,
      workstationName: "WS-WELD-04",
      isGrabable: true,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-08-20T11:00:00.000Z"),
      updatedBy: hse2.id,
      involvedEmployees: [tm3.id],
      involvedExternalPeople: [],
      witnessEmployees: [tl2.id, gl1.id],
      witnessExternalPeople: [ext6.id],
      classifications: [stop4.id],
      attachments: [file4.id],
    },
    // 5. D1 - Octubre
    {
      code: "26.10.14_TBAR(D1)E",
      type: "E",
      description:
        "Esfuerzo repentino por desbalance de matriz de inyectora requirió reposo médico de 24 horas.",
      incidentDateTime: new Date("2026-10-14T16:20:00.000Z"),
      location: "Planta Principal - Bahía Inyección E",
      area: "Sector Inyectora",
      departmentId: deptPc.id,
      managerId: manager1.id,
      machineEquipment: "Puente Grúa Demag 5T",
      severityId: sevD1.id,
      shopAxisId: shopInyectora.id,
      operationProcedureId: procNonStandard.id,
      workClassificationId: workNonRoutine.id,
      degreeOfInjuryId: injuryChronic.id,
      yokotenRankId: yokotenLine.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqOccasional.id,
      jobTypeId: jobProduction.id,
      workstationName: "WS-INYE-05",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-10-14T16:20:00.000Z"),
      updatedBy: hse1.id,
      involvedEmployees: [tm5.id],
      involvedExternalPeople: [ext4.id],
      witnessEmployees: [tl3.id],
      witnessExternalPeople: [],
      classifications: [stop6.id],
      attachments: [file7.id],
    },

    // --- 32 PRIMEROS AUXILIOS (FA) ---
    // 6. Enero
    {
      code: "26.01.08_TBAR(FA)T",
      type: "T",
      description:
        "Operario sufrió corte menor en dedo pulgar izquierdo al retirar pieza estampada.",
      incidentDateTime: new Date("2026-01-08T09:10:00.000Z"),
      location: "Planta Principal - Bahía A",
      area: "Ensamble",
      departmentId: deptDoor.id,
      managerId: manager1.id,
      machineEquipment: "Banco de Ensamble #1",
      severityId: sevFa.id,
      shopAxisId: shopEnsamblaje.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryMinor.id,
      yokotenRankId: yokotenStation.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobProduction.id,
      workstationName: "WS-ENS-06",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-01-08T09:10:00.000Z"),
      updatedBy: hse2.id,
      involvedEmployees: [tm1.id],
      involvedExternalPeople: [],
      witnessEmployees: [tl1.id],
      witnessExternalPeople: [],
      classifications: [stop1.id],
      attachments: [file3.id],
    },
    // 7. Enero
    {
      code: "26.01.20_TBAR(FA)T",
      type: "T",
      description:
        "Chispa de soldadora penetró abertura de guante de cuero provocando quemadura de primer grado.",
      incidentDateTime: new Date("2026-01-20T14:40:00.000Z"),
      location: "Planta Principal - Bahía Welding B",
      area: "Welding",
      departmentId: deptDoor.id,
      managerId: manager2.id,
      machineEquipment: "Soldadora por Punto ARO",
      severityId: sevFa.id,
      shopAxisId: shopWelding.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryMinor.id,
      yokotenRankId: yokotenStation.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobProduction.id,
      workstationName: "WS-WELD-07",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-01-20T14:40:00.000Z"),
      updatedBy: hse1.id,
      involvedEmployees: [tm3.id],
      involvedExternalPeople: [ext2.id],
      witnessEmployees: [tl2.id],
      witnessExternalPeople: [],
      classifications: [stop5.id],
      attachments: [],
    },
    // 8. Enero
    {
      code: "26.01.29_TBAR(FA)T",
      type: "T",
      description: "Contusión leve al girar el manipulador de piezas sin espacio de guarda.",
      incidentDateTime: new Date("2026-01-29T11:20:00.000Z"),
      location: "Planta Principal - Bahía C",
      area: "Asientos",
      departmentId: deptSeat.id,
      managerId: manager1.id,
      machineEquipment: "Brazo Manipulador Dalmec",
      severityId: sevFa.id,
      shopAxisId: shopEnsamblaje.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryMinor.id,
      yokotenRankId: yokotenLine.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobProduction.id,
      workstationName: "WS-SEAT-08",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: false,
      updatedAt: new Date("2026-02-02T10:00:00.000Z"),
      updatedBy: hse1.id,
      involvedEmployees: [tm9.id],
      involvedExternalPeople: [],
      witnessEmployees: [gl1.id],
      witnessExternalPeople: [],
      classifications: [stop1.id],
      attachments: [],
    },
    // 9. Febrero
    {
      code: "26.02.04_TBAR(FA)T",
      type: "T",
      description:
        "Operario aprisionó falange distal con mordaza de pinza neumática durante ajuste.",
      incidentDateTime: new Date("2026-02-04T15:15:00.000Z"),
      location: "Planta Principal - Bahía Headliner",
      area: "Headliner",
      departmentId: deptHeadliner.id,
      managerId: manager2.id,
      machineEquipment: "Engrampadora Neumática Bostitch",
      severityId: sevFa.id,
      shopAxisId: shopEnsamblaje.id,
      operationProcedureId: procNonStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryMinor.id,
      yokotenRankId: yokotenStation.id,
      employmentTypeId: empContract.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobProduction.id,
      workstationName: "WS-HEAD-09",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-01-29T11:20:00.000Z"),
      updatedBy: hse1.id,
      involvedEmployees: [tm7.id],
      involvedExternalPeople: [],
      witnessEmployees: [tl1.id],
      witnessExternalPeople: [ext1.id],
      classifications: [stop1.id],
      attachments: [file2.id],
    },
    // 10. Febrero
    {
      code: "26.02.23_TBAR(FA)T",
      type: "T",
      description: "Torsión de tobillo derecho al descender peldaño en línea de montaje.",
      incidentDateTime: new Date("2026-02-23T08:50:00.000Z"),
      location: "Planta Principal - Pasillo Central",
      area: "Calidad",
      departmentId: deptCalidad.id,
      managerId: manager1.id,
      machineEquipment: "Escalera Móvil de Inspección",
      severityId: sevFa.id,
      shopAxisId: shopEnsamblaje.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryMinor.id,
      yokotenRankId: yokotenStation.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobQuality.id,
      workstationName: "WS-CAL-10",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-02-23T08:50:00.000Z"),
      updatedBy: hse2.id,
      involvedEmployees: [tm6.id],
      involvedExternalPeople: [],
      witnessEmployees: [gl2.id],
      witnessExternalPeople: [],
      classifications: [stop2.id],
      attachments: [],
    },
    // 11. Marzo
    {
      code: "26.03.03_TBAR(FA)T",
      type: "T",
      description:
        "Ingreso de polvo residual a través de la ventilación lateral de los anteojos de seguridad.",
      incidentDateTime: new Date("2026-03-03T13:30:00.000Z"),
      location: "Planta Principal - Bahía Puertas",
      area: "Puertas",
      departmentId: deptDoor.id,
      managerId: manager2.id,
      machineEquipment: "Lijadora Orbital Mirka",
      severityId: sevFa.id,
      shopAxisId: shopEnsamblaje.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryMinor.id,
      yokotenRankId: yokotenLine.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobProduction.id,
      workstationName: "WS-DOOR-11",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-03-03T13:30:00.000Z"),
      updatedBy: hse1.id,
      involvedEmployees: [tm8.id],
      involvedExternalPeople: [ext4.id],
      witnessEmployees: [tl1.id],
      witnessExternalPeople: [],
      classifications: [stop1.id],
      attachments: [file3.id],
    },
    // 12. Marzo
    {
      code: "26.03.16_TBAR(FA)T",
      type: "T",
      description:
        "Carro de abastecimiento rozó la pierna del operario al doblar en esquina ciega.",
      incidentDateTime: new Date("2026-03-16T16:00:00.000Z"),
      location: "Planta Principal - Pasillo Logístico",
      area: "PC",
      departmentId: deptPc.id,
      managerId: manager1.id,
      machineEquipment: "Carro Kitting Manual",
      severityId: sevFa.id,
      shopAxisId: shopDespacho.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryMinor.id,
      yokotenRankId: yokotenPlant.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobForklift.id,
      workstationName: "WS-PC-12",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-03-16T16:00:00.000Z"),
      updatedBy: hse2.id,
      involvedEmployees: [tm10.id],
      involvedExternalPeople: [ext3.id],
      witnessEmployees: [tl3.id],
      witnessExternalPeople: [],
      classifications: [stop3.id],
      attachments: [],
    },
    // 13. Marzo
    {
      code: "26.03.28_TBAR(FA)T",
      type: "T",
      description:
        "Borde afilado de zuncho plástico cortó la palma de la mano al abrir paquete de insumos.",
      incidentDateTime: new Date("2026-03-28T10:15:00.000Z"),
      location: "Planta Principal - Bahía Despacho",
      area: "Despacho",
      departmentId: deptPc.id,
      managerId: manager2.id,
      machineEquipment: "Mesa de Desembalaje",
      severityId: sevFa.id,
      shopAxisId: shopDespacho.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryMinor.id,
      yokotenRankId: yokotenStation.id,
      employmentTypeId: empContract.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobProduction.id,
      workstationName: "WS-DESP-13",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-03-28T10:15:00.000Z"),
      updatedBy: hse1.id,
      involvedEmployees: [tm4.id],
      involvedExternalPeople: [],
      witnessEmployees: [gl1.id],
      witnessExternalPeople: [ext5.id],
      classifications: [stop1.id],
      attachments: [],
    },
    // 14. Abril
    {
      code: "26.04.08_TBAR(FA)T",
      type: "T",
      description:
        "Llave fija de 13mm cayó desde banco elevado impactando el empeine cubierto por calzado de seguridad.",
      incidentDateTime: new Date("2026-04-08T11:40:00.000Z"),
      location: "Planta Principal - Bahía Mantenimiento",
      area: "Mantenimiento",
      departmentId: deptCalidad.id,
      managerId: manager1.id,
      machineEquipment: "Banco de Ajuste Mecánico",
      severityId: sevFa.id,
      shopAxisId: shopEnsamblaje.id,
      operationProcedureId: procPreventive.id,
      workClassificationId: workMaintenance.id,
      degreeOfInjuryId: injuryMinor.id,
      yokotenRankId: yokotenStation.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqWeekly.id,
      jobTypeId: jobMaintenance.id,
      workstationName: "WS-MANT-14",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-04-08T11:40:00.000Z"),
      updatedBy: hse2.id,
      involvedEmployees: [tm2.id],
      involvedExternalPeople: [],
      witnessEmployees: [tl2.id],
      witnessExternalPeople: [],
      classifications: [stop6.id],
      attachments: [],
    },
    // 15. Abril
    {
      code: "26.04.21_TBAR(FA)T",
      type: "T",
      description:
        "Raspón en codo derecho al girar bruscamente en pasillo estrecho de almacenamiento.",
      incidentDateTime: new Date("2026-04-21T14:25:00.000Z"),
      location: "Planta Principal - Bahía Inyección",
      area: "Inyectora",
      departmentId: deptPc.id,
      managerId: manager2.id,
      machineEquipment: "Rack Dinámico de Bandejas",
      severityId: sevFa.id,
      shopAxisId: shopInyectora.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryMinor.id,
      yokotenRankId: yokotenStation.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobProduction.id,
      workstationName: "WS-INYE-15",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-04-21T14:25:00.000Z"),
      updatedBy: hse1.id,
      involvedEmployees: [tm5.id],
      involvedExternalPeople: [],
      witnessEmployees: [tl3.id],
      witnessExternalPeople: [],
      classifications: [stop1.id],
      attachments: [],
    },
    // 16. Mayo
    {
      code: "26.05.04_TBAR(FA)T",
      type: "T",
      description:
        "Contacto accidental del antebrazo con tramo no aislado de caño de vapor en prensa de conformado.",
      incidentDateTime: new Date("2026-05-04T09:30:00.000Z"),
      location: "Planta Principal - Bahía Headliner",
      area: "Headliner",
      departmentId: deptHeadliner.id,
      managerId: manager1.id,
      machineEquipment: "Prensa de Termoformado Cannon",
      severityId: sevFa.id,
      shopAxisId: shopEnsamblaje.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryMinor.id,
      yokotenRankId: yokotenLine.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobProduction.id,
      workstationName: "WS-HEAD-16",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-05-04T09:30:00.000Z"),
      updatedBy: hse2.id,
      involvedEmployees: [tm7.id],
      involvedExternalPeople: [ext6.id],
      witnessEmployees: [gl1.id],
      witnessExternalPeople: [],
      classifications: [stop5.id],
      attachments: [file2.id],
    },
    // 17. Mayo
    {
      code: "26.05.22_TBAR(FA)T",
      type: "T",
      description:
        "Manguera enrollada deficientemente provocó tropiezo con contusión leve en rodilla.",
      incidentDateTime: new Date("2026-05-22T15:05:00.000Z"),
      location: "Planta Principal - Bahía Ensamble",
      area: "Ensamblaje",
      departmentId: deptDoor.id,
      managerId: manager2.id,
      machineEquipment: "Carretel Neumático Retráctil",
      severityId: sevFa.id,
      shopAxisId: shopEnsamblaje.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryMinor.id,
      yokotenRankId: yokotenStation.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobProduction.id,
      workstationName: "WS-ENS-17",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-05-22T15:05:00.000Z"),
      updatedBy: hse1.id,
      involvedEmployees: [tm1.id],
      involvedExternalPeople: [],
      witnessEmployees: [tl1.id],
      witnessExternalPeople: [],
      classifications: [stop2.id],
      attachments: [],
    },
    // 18. Junio
    {
      code: "26.06.03_TBAR(FA)T",
      type: "T",
      description:
        "Retorno violento de cupla rápida atrapó la punta del guante pellizcando la piel.",
      incidentDateTime: new Date("2026-06-03T11:50:00.000Z"),
      location: "Planta Principal - Bahía Welding",
      area: "Welding",
      departmentId: deptDoor.id,
      managerId: manager1.id,
      machineEquipment: "Línea de Aire Comprimido 6 Bar",
      severityId: sevFa.id,
      shopAxisId: shopWelding.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryMinor.id,
      yokotenRankId: yokotenStation.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobProduction.id,
      workstationName: "WS-WELD-18",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-06-03T11:50:00.000Z"),
      updatedBy: hse2.id,
      involvedEmployees: [tm3.id],
      involvedExternalPeople: [],
      witnessEmployees: [tl2.id],
      witnessExternalPeople: [ext2.id],
      classifications: [stop1.id],
      attachments: [],
    },
    // 19. Junio
    {
      code: "26.06.15_TBAR(FA)T",
      type: "T",
      description: "Cúter de seguridad rozó el dedo pulgar al rasgar cinta de embalaje.",
      incidentDateTime: new Date("2026-06-15T08:20:00.000Z"),
      location: "Planta Principal - Bahía Despacho",
      area: "Despacho",
      departmentId: deptPc.id,
      managerId: manager2.id,
      machineEquipment: "Cúter Autotráctil Martor",
      severityId: sevFa.id,
      shopAxisId: shopDespacho.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryMinor.id,
      yokotenRankId: yokotenStation.id,
      employmentTypeId: empContract.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobProduction.id,
      workstationName: "WS-DESP-19",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-06-15T08:20:00.000Z"),
      updatedBy: hse1.id,
      involvedEmployees: [tm10.id],
      involvedExternalPeople: [ext3.id],
      witnessEmployees: [tl3.id],
      witnessExternalPeople: [],
      classifications: [stop1.id],
      attachments: [file3.id],
    },
    // 20. Junio
    {
      code: "26.06.26_TBAR(FA)E",
      type: "E",
      description:
        "Torquímetro angular neumático generó fuerza de reacción en la muñeca al alcanzar torque máximo.",
      incidentDateTime: new Date("2026-06-26T14:35:00.000Z"),
      location: "Planta Principal - Bahía Asientos",
      area: "Asientos",
      departmentId: deptSeat.id,
      managerId: manager1.id,
      machineEquipment: "Atornillador Neumático Atlas Copco",
      severityId: sevFa.id,
      shopAxisId: shopEnsamblaje.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryMinor.id,
      yokotenRankId: yokotenStation.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobProduction.id,
      workstationName: "WS-SEAT-20",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-06-26T14:35:00.000Z"),
      updatedBy: hse2.id,
      involvedEmployees: [tm9.id],
      involvedExternalPeople: [],
      witnessEmployees: [gl2.id],
      witnessExternalPeople: [],
      classifications: [stop1.id],
      attachments: [],
    },
    // 21. Julio
    {
      code: "26.07.02_TBAR(FA)T",
      type: "T",
      description:
        "Rebote de viruta plástica al utilizar pistola de aire a alta presión sin pantalla de protección.",
      incidentDateTime: new Date("2026-07-02T10:00:00.000Z"),
      location: "Planta Principal - Bahía Inyección",
      area: "Inyectora",
      departmentId: deptDoor.id,
      managerId: manager2.id,
      machineEquipment: "Pistola de Aire Comprimido Silvent",
      severityId: sevFa.id,
      shopAxisId: shopInyectora.id,
      operationProcedureId: procNonStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryMinor.id,
      yokotenRankId: yokotenLine.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobProduction.id,
      workstationName: "WS-INYE-21",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-07-02T10:00:00.000Z"),
      updatedBy: hse1.id,
      involvedEmployees: [tm5.id],
      involvedExternalPeople: [],
      witnessEmployees: [tl3.id],
      witnessExternalPeople: [ext4.id],
      classifications: [stop1.id],
      attachments: [file6.id],
    },
    // 22. Julio
    {
      code: "26.07.14_TBAR(FA)T",
      type: "T",
      description:
        "Fricción de antebrazo con banda transportadora de rodillos en movimiento al acomodar caja.",
      incidentDateTime: new Date("2026-07-14T13:40:00.000Z"),
      location: "Planta Principal - Bahía Despacho",
      area: "Despacho",
      departmentId: deptPc.id,
      managerId: manager1.id,
      machineEquipment: "Cinta Transportadora Interroll",
      severityId: sevFa.id,
      shopAxisId: shopDespacho.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryMinor.id,
      yokotenRankId: yokotenStation.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobProduction.id,
      workstationName: "WS-DESP-22",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-07-14T13:40:00.000Z"),
      updatedBy: hse2.id,
      involvedEmployees: [tm4.id],
      involvedExternalPeople: [],
      witnessEmployees: [gl1.id],
      witnessExternalPeople: [],
      classifications: [stop1.id],
      attachments: [],
    },
    // 23. Julio
    {
      code: "26.07.27_TBAR(FA)T",
      type: "T",
      description:
        "La rueda trasera de la zorra manual impactó el talón protegido por zapato de seguridad.",
      incidentDateTime: new Date("2026-07-27T16:15:00.000Z"),
      location: "Planta Principal - Bahía Ensamble",
      area: "Ensamblaje",
      departmentId: deptHeadliner.id,
      managerId: manager2.id,
      machineEquipment: "Transpaleta Manual Jungheinrich 2500kg",
      severityId: sevFa.id,
      shopAxisId: shopEnsamblaje.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryMinor.id,
      yokotenRankId: yokotenPlant.id,
      employmentTypeId: empContract.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobProduction.id,
      workstationName: "WS-ENS-23",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-07-27T16:15:00.000Z"),
      updatedBy: hse1.id,
      involvedEmployees: [tm7.id],
      involvedExternalPeople: [ext5.id],
      witnessEmployees: [tl1.id],
      witnessExternalPeople: [],
      classifications: [stop3.id],
      attachments: [],
    },
    // 24. Agosto
    {
      code: "26.08.04_TBAR(FA)T",
      type: "T",
      description: "Roce con arista viva en canal de enfriamiento del molde de inyección.",
      incidentDateTime: new Date("2026-08-04T09:25:00.000Z"),
      location: "Planta Principal - Bahía Inyección",
      area: "Inyectora",
      departmentId: deptDoor.id,
      managerId: manager1.id,
      machineEquipment: "Molde de Inyección Panel Lateral",
      severityId: sevFa.id,
      shopAxisId: shopInyectora.id,
      operationProcedureId: procPreventive.id,
      workClassificationId: workMaintenance.id,
      degreeOfInjuryId: injuryMinor.id,
      yokotenRankId: yokotenStation.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqWeekly.id,
      jobTypeId: jobMaintenance.id,
      workstationName: "WS-INYE-24",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-08-04T09:25:00.000Z"),
      updatedBy: hse2.id,
      involvedEmployees: [tm2.id],
      involvedExternalPeople: [],
      witnessEmployees: [tl3.id],
      witnessExternalPeople: [],
      classifications: [stop1.id],
      attachments: [file3.id],
    },
    // 25. Agosto
    {
      code: "26.08.17_TBAR(FA)T",
      type: "T",
      description:
        "Mordaza caliente de selladora plástica rozó el dedo índice del operario al acomodar bolsa.",
      incidentDateTime: new Date("2026-08-17T11:10:00.000Z"),
      location: "Planta Principal - Bahía Despacho",
      area: "Despacho",
      departmentId: deptPc.id,
      managerId: manager2.id,
      machineEquipment: "Selladora de Polietileno Térmica",
      severityId: sevFa.id,
      shopAxisId: shopDespacho.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryMinor.id,
      yokotenRankId: yokotenStation.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobProduction.id,
      workstationName: "WS-DESP-25",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-08-17T11:10:00.000Z"),
      updatedBy: hse1.id,
      involvedEmployees: [tm10.id],
      involvedExternalPeople: [],
      witnessEmployees: [tl3.id],
      witnessExternalPeople: [ext3.id],
      classifications: [stop5.id],
      attachments: [],
    },
    // 26. Agosto
    {
      code: "26.08.28_TBAR(FA)T",
      type: "T",
      description:
        "Tabique de madera de pallet de recambio aprisionó el dedo contra el marco de apoyo.",
      incidentDateTime: new Date("2026-08-28T15:20:00.000Z"),
      location: "Planta Principal - Bahía Puertas",
      area: "Puertas",
      departmentId: deptDoor.id,
      managerId: manager1.id,
      machineEquipment: "Pallet de Madera Normalizado",
      severityId: sevFa.id,
      shopAxisId: shopEnsamblaje.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryMinor.id,
      yokotenRankId: yokotenStation.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobProduction.id,
      workstationName: "WS-DOOR-26",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-08-28T15:20:00.000Z"),
      updatedBy: hse2.id,
      involvedEmployees: [tm8.id],
      involvedExternalPeople: [],
      witnessEmployees: [gl2.id],
      witnessExternalPeople: [],
      classifications: [stop6.id],
      attachments: [],
    },
    // 27. Septiembre
    {
      code: "26.09.02_TBAR(FA)T",
      type: "T",
      description:
        "Operario sujetó pieza recién expulsada sin esperar tiempo reglamentario de enfriamiento.",
      incidentDateTime: new Date("2026-09-02T08:45:00.000Z"),
      location: "Planta Principal - Bahía Inyección",
      area: "Inyectora",
      departmentId: deptDoor.id,
      managerId: manager2.id,
      machineEquipment: "Inyectora Engel Duo 1500T",
      severityId: sevFa.id,
      shopAxisId: shopInyectora.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryMinor.id,
      yokotenRankId: yokotenStation.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobProduction.id,
      workstationName: "WS-INYE-27",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-09-02T08:45:00.000Z"),
      updatedBy: hse1.id,
      involvedEmployees: [tm5.id],
      involvedExternalPeople: [],
      witnessEmployees: [tl3.id],
      witnessExternalPeople: [],
      classifications: [stop5.id],
      attachments: [],
    },
    // 28. Septiembre
    {
      code: "26.09.15_TBAR(FA)T",
      type: "T",
      description:
        "Punta de fleje metálico desgastado rozó la muñeca del operario al desarmar lote.",
      incidentDateTime: new Date("2026-09-15T14:10:00.000Z"),
      location: "Planta Principal - Bahía Calidad",
      area: "Calidad",
      departmentId: deptCalidad.id,
      managerId: manager1.id,
      machineEquipment: "Mesa de Recepción de Calidad",
      severityId: sevFa.id,
      shopAxisId: shopEnsamblaje.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryMinor.id,
      yokotenRankId: yokotenStation.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobQuality.id,
      workstationName: "WS-CAL-28",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-09-15T14:10:00.000Z"),
      updatedBy: hse2.id,
      involvedEmployees: [tm6.id],
      involvedExternalPeople: [ext4.id],
      witnessEmployees: [gl1.id],
      witnessExternalPeople: [],
      classifications: [stop1.id],
      attachments: [],
    },
    // 29. Septiembre
    {
      code: "26.09.29_TBAR(FA)T",
      type: "T",
      description:
        "Tornillo M12 cayó desde pasarela técnica superior rebotando en el casco de seguridad.",
      incidentDateTime: new Date("2026-09-29T10:30:00.000Z"),
      location: "Planta Principal - Pasarela Nivel +3m",
      area: "Welding",
      departmentId: deptDoor.id,
      managerId: manager2.id,
      machineEquipment: "Estructura Elevada de Pasarela",
      severityId: sevFa.id,
      shopAxisId: shopWelding.id,
      operationProcedureId: procPreventive.id,
      workClassificationId: workMaintenance.id,
      degreeOfInjuryId: injuryMinor.id,
      yokotenRankId: yokotenPlant.id,
      employmentTypeId: empContract.id,
      workFrequencyId: freqOccasional.id,
      jobTypeId: jobMaintenance.id,
      workstationName: "WS-WELD-29",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-09-29T10:30:00.000Z"),
      updatedBy: hse1.id,
      involvedEmployees: [tm2.id],
      involvedExternalPeople: [ext6.id],
      witnessEmployees: [tl2.id],
      witnessExternalPeople: [],
      classifications: [stop6.id],
      attachments: [file2.id],
    },
    // 30. Octubre
    {
      code: "26.10.05_TBAR(FA)E",
      type: "E",
      description: "Tensión en músculo deltoides al posicionar cableado de techo en carrocería.",
      incidentDateTime: new Date("2026-10-05T11:00:00.000Z"),
      location: "Planta Principal - Bahía Headliner",
      area: "Headliner",
      departmentId: deptHeadliner.id,
      managerId: manager1.id,
      machineEquipment: "Dispositivo de Sujeción de Techo",
      severityId: sevFa.id,
      shopAxisId: shopEnsamblaje.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryMinor.id,
      yokotenRankId: yokotenStation.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobProduction.id,
      workstationName: "WS-HEAD-30",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-10-05T11:00:00.000Z"),
      updatedBy: hse2.id,
      involvedEmployees: [tm7.id],
      involvedExternalPeople: [],
      witnessEmployees: [tl1.id],
      witnessExternalPeople: [],
      classifications: [stop1.id],
      attachments: [],
    },
    // 31. Octubre
    {
      code: "26.10.18_TBAR(FA)T",
      type: "T",
      description: "Deslizamiento accidental de filo de navaja sobre dedo meñique.",
      incidentDateTime: new Date("2026-10-18T15:40:00.000Z"),
      location: "Planta Principal - Bahía Asientos",
      area: "Asientos",
      departmentId: deptSeat.id,
      managerId: manager2.id,
      machineEquipment: "Cortadora de Espuma Poliuretánica",
      severityId: sevFa.id,
      shopAxisId: shopEnsamblaje.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryMinor.id,
      yokotenRankId: yokotenStation.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobProduction.id,
      workstationName: "WS-SEAT-31",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-10-18T15:40:00.000Z"),
      updatedBy: hse1.id,
      involvedEmployees: [tm9.id],
      involvedExternalPeople: [],
      witnessEmployees: [gl2.id],
      witnessExternalPeople: [],
      classifications: [stop1.id],
      attachments: [file3.id],
    },
    // 32. Octubre
    {
      code: "26.10.30_TBAR(FA)T",
      type: "T",
      description: "Operario golpeó la pierna contra soporte sobresaliente de banco de trabajo.",
      incidentDateTime: new Date("2026-10-30T10:15:00.000Z"),
      location: "Planta Principal - Bahía Ensamble",
      area: "Ensamblaje",
      departmentId: deptDoor.id,
      managerId: manager1.id,
      machineEquipment: "Banco de Premontaje #4",
      severityId: sevFa.id,
      shopAxisId: shopEnsamblaje.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryMinor.id,
      yokotenRankId: yokotenStation.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobProduction.id,
      workstationName: "WS-ENS-32",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-10-30T10:15:00.000Z"),
      updatedBy: hse2.id,
      involvedEmployees: [tm1.id],
      involvedExternalPeople: [],
      witnessEmployees: [tl1.id],
      witnessExternalPeople: [],
      classifications: [stop1.id],
      attachments: [],
    },
    // 33. Noviembre
    {
      code: "26.11.04_TBAR(FA)T",
      type: "T",
      description: "Gotas de fluido de corte salieron despedidas por boquilla desalineada.",
      incidentDateTime: new Date("2026-11-04T09:00:00.000Z"),
      location: "Planta Principal - Taller Mecánico",
      area: "Mantenimiento",
      departmentId: deptCalidad.id,
      managerId: manager2.id,
      machineEquipment: "Fresadora CNC Haas VF-2",
      severityId: sevFa.id,
      shopAxisId: shopEnsamblaje.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workMaintenance.id,
      degreeOfInjuryId: injuryMinor.id,
      yokotenRankId: yokotenStation.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobMaintenance.id,
      workstationName: "WS-MANT-33",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-11-04T09:00:00.000Z"),
      updatedBy: hse1.id,
      involvedEmployees: [tm2.id],
      involvedExternalPeople: [ext5.id],
      witnessEmployees: [tl2.id],
      witnessExternalPeople: [],
      classifications: [stop1.id],
      attachments: [],
    },
    // 34. Noviembre
    {
      code: "26.11.13_TBAR(FA)T",
      type: "T",
      description:
        "Brazo soporte de chapa se desprendió del encastre golpeando el calzado de seguridad.",
      incidentDateTime: new Date("2026-11-13T13:30:00.000Z"),
      location: "Planta Principal - Bahía Puertas",
      area: "Puertas",
      departmentId: deptDoor.id,
      managerId: manager1.id,
      machineEquipment: "Dispositivo de Sujeción de Puerta",
      severityId: sevFa.id,
      shopAxisId: shopEnsamblaje.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryMinor.id,
      yokotenRankId: yokotenStation.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobProduction.id,
      workstationName: "WS-DOOR-34",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-11-13T13:30:00.000Z"),
      updatedBy: hse2.id,
      involvedEmployees: [tm8.id],
      involvedExternalPeople: [],
      witnessEmployees: [gl2.id],
      witnessExternalPeople: [],
      classifications: [stop6.id],
      attachments: [],
    },
    // 35. Noviembre
    {
      code: "26.09.27_TBAR(FA)E",
      type: "E",
      description: "Molestia en trapecio al girar armazón metálico de asiento sin ayuda.",
      incidentDateTime: new Date("2026-09-27T16:45:00.000Z"),
      location: "Planta Principal - Bahía Asientos",
      area: "Asientos",
      departmentId: deptSeat.id,
      managerId: manager2.id,
      machineEquipment: "Dispositivo Giratorio Manual",
      severityId: sevFa.id,
      shopAxisId: shopEnsamblaje.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryMinor.id,
      yokotenRankId: yokotenStation.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobProduction.id,
      workstationName: "WS-SEAT-35",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-09-27T16:45:00.000Z"),
      updatedBy: hse1.id,
      involvedEmployees: [tm9.id],
      involvedExternalPeople: [],
      witnessEmployees: [tl1.id],
      witnessExternalPeople: [],
      classifications: [stop1.id],
      attachments: [],
    },
    // 36. Diciembre
    {
      code: "26.11.07_TBAR(FA)T",
      type: "T",
      description:
        "Borde de manga de camisa enganchó brevemente en rodillo guía sin causar lesión en piel.",
      incidentDateTime: new Date("2026-11-07T10:20:00.000Z"),
      location: "Planta Principal - Bahía Despacho",
      area: "Despacho",
      departmentId: deptPc.id,
      managerId: manager1.id,
      machineEquipment: "Transportador de Rodillos Motorizado",
      severityId: sevFa.id,
      shopAxisId: shopDespacho.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryMinor.id,
      yokotenRankId: yokotenLine.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobProduction.id,
      workstationName: "WS-DESP-36",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-11-07T10:20:00.000Z"),
      updatedBy: hse2.id,
      involvedEmployees: [tm4.id],
      involvedExternalPeople: [],
      witnessEmployees: [gl1.id],
      witnessExternalPeople: [ext3.id],
      classifications: [stop1.id],
      attachments: [file7.id],
    },
    // 37. Diciembre
    {
      code: "26.11.08_TBAR(FA)T",
      type: "T",
      description: "Tapa batiente de tolva de alimentación cayó golpeando el hombro del operario.",
      incidentDateTime: new Date("2026-11-08T14:50:00.000Z"),
      location: "Planta Principal - Bahía Inyección",
      area: "Inyectora",
      departmentId: deptDoor.id,
      managerId: manager2.id,
      machineEquipment: "Tolva de Granzas Plásticas Wittmann",
      severityId: sevFa.id,
      shopAxisId: shopInyectora.id,
      operationProcedureId: procNonStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryMinor.id,
      yokotenRankId: yokotenStation.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobProduction.id,
      workstationName: "WS-INYE-37",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-11-08T14:50:00.000Z"),
      updatedBy: hse1.id,
      involvedEmployees: [tm5.id],
      involvedExternalPeople: [],
      witnessEmployees: [tl3.id],
      witnessExternalPeople: [],
      classifications: [stop1.id],
      attachments: [],
    },

    // --- 24 CASI ACCIDENTES (NM) ---
    // 38. Enero
    {
      code: "26.01.25_TBAR(NM)T",
      type: "T",
      description:
        "Cuchilla de autoelevador rozó protección de columna metálica en maniobra de marcha atrás.",
      incidentDateTime: new Date("2026-01-25T15:30:00.000Z"),
      location: "Planta Principal - Pasillo Logístico 2",
      area: "PC",
      departmentId: deptPc.id,
      managerId: manager1.id,
      machineEquipment: "Autoelevador Toyota 8FGU25",
      severityId: sevNm.id,
      shopAxisId: shopDespacho.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryNone.id,
      yokotenRankId: yokotenPlant.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobForklift.id,
      workstationName: "WS-PC-38",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-01-25T15:30:00.000Z"),
      updatedBy: hse2.id,
      involvedEmployees: [tm4.id],
      involvedExternalPeople: [],
      witnessEmployees: [tl3.id],
      witnessExternalPeople: [ext3.id],
      classifications: [stop3.id],
      attachments: [file10.id],
    },
    // 39. Febrero
    {
      code: "26.02.11_TBAR(NM)T",
      type: "T",
      description:
        "Manguera hidráulica se desacopló liberando fluido a presión sin impacto en personal.",
      incidentDateTime: new Date("2026-02-11T12:00:00.000Z"),
      location: "Planta Principal - Bahía Puertas",
      area: "Puertas",
      departmentId: deptDoor.id,
      managerId: manager2.id,
      machineEquipment: "Centralita Hidráulica Rexroth",
      severityId: sevNm.id,
      shopAxisId: shopEnsamblaje.id,
      operationProcedureId: procPreventive.id,
      workClassificationId: workMaintenance.id,
      degreeOfInjuryId: injuryNone.id,
      yokotenRankId: yokotenLine.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqWeekly.id,
      jobTypeId: jobMaintenance.id,
      workstationName: "WS-DOOR-39",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-02-11T12:00:00.000Z"),
      updatedBy: hse1.id,
      involvedEmployees: [tm2.id],
      involvedExternalPeople: [],
      witnessEmployees: [gl2.id],
      witnessExternalPeople: [],
      classifications: [stop1.id],
      attachments: [],
    },
    // 40. Febrero
    {
      code: "26.02.27_TBAR(NM)T",
      type: "T",
      description:
        "Pallet de plástico resbaló del rack de altura cayendo sobre pasillo delimitado sin operarios presentes.",
      incidentDateTime: new Date("2026-02-27T17:10:00.000Z"),
      location: "Planta Principal - Depósito de Racks",
      area: "Despacho",
      departmentId: deptPc.id,
      managerId: manager1.id,
      machineEquipment: "Estructura de Racks Mecalux",
      severityId: sevNm.id,
      shopAxisId: shopDespacho.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryNone.id,
      yokotenRankId: yokotenPlant.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobForklift.id,
      workstationName: "WS-DESP-40",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-02-27T17:10:00.000Z"),
      updatedBy: hse2.id,
      involvedEmployees: [tm4.id],
      involvedExternalPeople: [ext3.id],
      witnessEmployees: [tl3.id],
      witnessExternalPeople: [],
      classifications: [stop6.id, stop2.id],
      attachments: [file1.id],
    },
    // 41. Marzo
    {
      code: "26.03.09_TBAR(NM)T",
      type: "T",
      description: "Chispas volaron fuera de cabina cayendo en contenedor plástico sin ignición.",
      incidentDateTime: new Date("2026-03-09T08:15:00.000Z"),
      location: "Planta Principal - Bahía Welding",
      area: "Welding",
      departmentId: deptDoor.id,
      managerId: manager2.id,
      machineEquipment: "Robot de Soldadura Fanuc ArcMate",
      severityId: sevNm.id,
      shopAxisId: shopWelding.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryNone.id,
      yokotenRankId: yokotenStation.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobProduction.id,
      workstationName: "WS-WELD-41",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-03-09T08:15:00.000Z"),
      updatedBy: hse1.id,
      involvedEmployees: [tm3.id],
      involvedExternalPeople: [],
      witnessEmployees: [tl2.id],
      witnessExternalPeople: [ext2.id],
      classifications: [stop5.id],
      attachments: [],
    },
    // 42. Marzo
    {
      code: "26.03.22_TBAR(NM)T",
      type: "T",
      description:
        "Robot avanzó 20 cm antes de pulsar parada de emergencia sin personas en el radio de giro.",
      incidentDateTime: new Date("2026-03-22T14:45:00.000Z"),
      location: "Planta Principal - Celda Robot 3",
      area: "Welding",
      departmentId: deptDoor.id,
      managerId: manager1.id,
      machineEquipment: "Robot Kuka KR Cybertech",
      severityId: sevNm.id,
      shopAxisId: shopWelding.id,
      operationProcedureId: procNonStandard.id,
      workClassificationId: workMaintenance.id,
      degreeOfInjuryId: injuryNone.id,
      yokotenRankId: yokotenOtherPlants.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqMonthly.id,
      jobTypeId: jobMaintenance.id,
      workstationName: "WS-WELD-42",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-03-22T14:45:00.000Z"),
      updatedBy: hse2.id,
      involvedEmployees: [tm2.id],
      involvedExternalPeople: [ext2.id],
      witnessEmployees: [gl1.id],
      witnessExternalPeople: [],
      classifications: [stop1.id],
      attachments: [file5.id],
    },
    // 43. Abril
    {
      code: "26.04.02_TBAR(NM)T",
      type: "T",
      description:
        "Carro autónomo no detuvo la marcha en punto marcado chocando suavemente contra paragolpes de goma.",
      incidentDateTime: new Date("2026-04-02T11:30:00.000Z"),
      location: "Planta Principal - Bahía Ensamble",
      area: "Ensamblaje",
      departmentId: deptHeadliner.id,
      managerId: manager2.id,
      machineEquipment: "AGV Guisado Kivnon",
      severityId: sevNm.id,
      shopAxisId: shopEnsamblaje.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryNone.id,
      yokotenRankId: yokotenLine.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobProduction.id,
      workstationName: "WS-ENS-43",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-04-02T11:30:00.000Z"),
      updatedBy: hse1.id,
      involvedEmployees: [tm1.id],
      involvedExternalPeople: [],
      witnessEmployees: [tl1.id],
      witnessExternalPeople: [],
      classifications: [stop3.id],
      attachments: [],
    },
    // 44. Abril
    {
      code: "26.04.14_TBAR(NM)T",
      type: "T",
      description:
        "Fuga en bidón de adhesivo termofusible contenida dentro de la bandeja de retención.",
      incidentDateTime: new Date("2026-04-14T09:20:00.000Z"),
      location: "Planta Principal - Bahía Headliner",
      area: "Headliner",
      departmentId: deptHeadliner.id,
      managerId: manager1.id,
      machineEquipment: "Unidad Dosificadora Nordson",
      severityId: sevNm.id,
      shopAxisId: shopEnsamblaje.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryNone.id,
      yokotenRankId: yokotenStation.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobProduction.id,
      workstationName: "WS-HEAD-44",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-04-14T09:20:00.000Z"),
      updatedBy: hse2.id,
      involvedEmployees: [tm7.id],
      involvedExternalPeople: [],
      witnessEmployees: [gl1.id],
      witnessExternalPeople: [],
      classifications: [stop1.id],
      attachments: [],
    },
    // 45. Abril
    {
      code: "26.04.27_TBAR(NM)T",
      type: "T",
      description: "Traba de seguridad de gancho de puente grúa cedió sin carga suspendida.",
      incidentDateTime: new Date("2026-04-27T16:00:00.000Z"),
      location: "Planta Principal - Bahía Inyección",
      area: "Inyectora",
      departmentId: deptDoor.id,
      managerId: manager2.id,
      machineEquipment: "Puente Grúa Demag 10T",
      severityId: sevNm.id,
      shopAxisId: shopInyectora.id,
      operationProcedureId: procPreventive.id,
      workClassificationId: workMaintenance.id,
      degreeOfInjuryId: injuryNone.id,
      yokotenRankId: yokotenPlant.id,
      employmentTypeId: empContract.id,
      workFrequencyId: freqWeekly.id,
      jobTypeId: jobMaintenance.id,
      workstationName: "WS-INYE-45",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-04-27T16:00:00.000Z"),
      updatedBy: hse1.id,
      involvedEmployees: [tm2.id],
      involvedExternalPeople: [ext5.id],
      witnessEmployees: [tl3.id],
      witnessExternalPeople: [],
      classifications: [stop6.id],
      attachments: [file9.id],
    },
    // 46. Mayo
    {
      code: "26.05.10_TBAR(NM)T",
      type: "T",
      description:
        "Caída brusca de presión provocó el bloqueo preventivo automático de las pinzas de amarre.",
      incidentDateTime: new Date("2026-05-10T11:40:00.000Z"),
      location: "Planta Principal - Bahía Asientos",
      area: "Asientos",
      departmentId: deptSeat.id,
      managerId: manager1.id,
      machineEquipment: "Compresor Atlas Copco GA75",
      severityId: sevNm.id,
      shopAxisId: shopEnsamblaje.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryNone.id,
      yokotenRankId: yokotenLine.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobProduction.id,
      workstationName: "WS-SEAT-46",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-05-10T11:40:00.000Z"),
      updatedBy: hse2.id,
      involvedEmployees: [tm9.id],
      involvedExternalPeople: [],
      witnessEmployees: [gl2.id],
      witnessExternalPeople: [],
      classifications: [stop1.id],
      attachments: [],
    },
    // 47. Mayo
    {
      code: "26.05.28_TBAR(NM)T",
      type: "T",
      description:
        "Pérdida momentánea de tracción de rueda directriz por condensación de aire acondicionado en el piso.",
      incidentDateTime: new Date("2026-05-28T14:10:00.000Z"),
      location: "Planta Principal - Pasillo Climatizado",
      area: "Calidad",
      departmentId: deptCalidad.id,
      managerId: manager2.id,
      machineEquipment: "Transpaleta Eléctrica Crown WP3000",
      severityId: sevNm.id,
      shopAxisId: shopEnsamblaje.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryNone.id,
      yokotenRankId: yokotenPlant.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobQuality.id,
      workstationName: "WS-CAL-47",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: false,
      updatedAt: new Date("2026-05-31T09:00:00.000Z"),
      updatedBy: hse2.id,
      involvedEmployees: [tm6.id],
      involvedExternalPeople: [],
      witnessEmployees: [tl1.id],
      witnessExternalPeople: [ext4.id],
      classifications: [stop3.id],
      attachments: [],
    },
    // 48. Junio
    {
      code: "26.06.09_TBAR(NM)T",
      type: "T",
      description:
        "Micro de seguridad con resorte trabado no envió señal de paro inmediato al abrir puerta de servicio.",
      incidentDateTime: new Date("2026-06-09T08:30:00.000Z"),
      location: "Planta Principal - Celda Soldadura 1",
      area: "Welding",
      departmentId: deptDoor.id,
      managerId: manager1.id,
      machineEquipment: "Enclavamiento Schmersal AZM201",
      severityId: sevNm.id,
      shopAxisId: shopWelding.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryNone.id,
      yokotenRankId: yokotenPlant.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobProduction.id,
      workstationName: "WS-WELD-48",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-05-28T14:10:00.000Z"),
      updatedBy: hse2.id,
      involvedEmployees: [tm3.id],
      involvedExternalPeople: [],
      witnessEmployees: [tl2.id],
      witnessExternalPeople: [],
      classifications: [stop1.id],
      attachments: [file4.id],
    },
    // 49. Junio
    {
      code: "26.06.21_TBAR(NM)T",
      type: "T",
      description: "Interrupción de energía generó parada súbita sin caída de piezas suspendidas.",
      incidentDateTime: new Date("2026-06-21T15:20:00.000Z"),
      location: "Planta Principal - Subestación 2",
      area: "Mantenimiento",
      departmentId: deptPc.id,
      managerId: manager2.id,
      machineEquipment: "Tablero General de Distribución Schneider",
      severityId: sevNm.id,
      shopAxisId: shopEnsamblaje.id,
      operationProcedureId: procPreventive.id,
      workClassificationId: workMaintenance.id,
      degreeOfInjuryId: injuryNone.id,
      yokotenRankId: yokotenPlant.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqMonthly.id,
      jobTypeId: jobMaintenance.id,
      workstationName: "WS-MANT-49",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-06-21T15:20:00.000Z"),
      updatedBy: hse1.id,
      involvedEmployees: [tm2.id],
      involvedExternalPeople: [ext6.id],
      witnessEmployees: [gl1.id],
      witnessExternalPeople: [],
      classifications: [stop4.id],
      attachments: [],
    },
    // 50. Julio
    {
      code: "26.07.08_TBAR(NM)T",
      type: "T",
      description:
        "Herramienta atada a equilibrador soltó el mosquetón cayendo sobre red de contención.",
      incidentDateTime: new Date("2026-07-08T10:45:00.000Z"),
      location: "Planta Principal - Bahía Ensamble Techo",
      area: "Headliner",
      departmentId: deptHeadliner.id,
      managerId: manager1.id,
      machineEquipment: "Equilibrador de Carga Tecna",
      severityId: sevNm.id,
      shopAxisId: shopEnsamblaje.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryNone.id,
      yokotenRankId: yokotenStation.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobProduction.id,
      workstationName: "WS-HEAD-50",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-07-08T10:45:00.000Z"),
      updatedBy: hse2.id,
      involvedEmployees: [tm7.id],
      involvedExternalPeople: [],
      witnessEmployees: [tl1.id],
      witnessExternalPeople: [],
      classifications: [stop6.id],
      attachments: [],
    },
    // 51. Julio
    {
      code: "26.07.20_TBAR(NM)T",
      type: "T",
      description: "Sensado falso de pieza provocó ciclo en vacío de manipulador neumático.",
      incidentDateTime: new Date("2026-07-20T12:15:00.000Z"),
      location: "Planta Principal - Bahía Puertas",
      area: "Puertas",
      departmentId: deptDoor.id,
      managerId: manager2.id,
      machineEquipment: "Manipulador Articulado Palamatic",
      severityId: sevNm.id,
      shopAxisId: shopEnsamblaje.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryNone.id,
      yokotenRankId: yokotenStation.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobProduction.id,
      workstationName: "WS-DOOR-51",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-07-20T12:15:00.000Z"),
      updatedBy: hse1.id,
      involvedEmployees: [tm8.id],
      involvedExternalPeople: [],
      witnessEmployees: [gl2.id],
      witnessExternalPeople: [],
      classifications: [stop1.id],
      attachments: [],
    },
    // 52. Agosto
    {
      code: "26.08.11_TBAR(NM)T",
      type: "T",
      description:
        "Control previo detectó deshilachado en fibra sintética de faja de izaje, retirándola de servicio.",
      incidentDateTime: new Date("2026-08-11T09:10:00.000Z"),
      location: "Planta Principal - Taller de Moldes",
      area: "Inyectora",
      departmentId: deptDoor.id,
      managerId: manager1.id,
      machineEquipment: "Faja de Poliéster SpanSet 3T",
      severityId: sevNm.id,
      shopAxisId: shopInyectora.id,
      operationProcedureId: procPreventive.id,
      workClassificationId: workMaintenance.id,
      degreeOfInjuryId: injuryNone.id,
      yokotenRankId: yokotenPlant.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobMaintenance.id,
      workstationName: "WS-INYE-52",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-08-11T09:10:00.000Z"),
      updatedBy: hse2.id,
      involvedEmployees: [tm2.id],
      involvedExternalPeople: [ext5.id],
      witnessEmployees: [tl3.id],
      witnessExternalPeople: [],
      classifications: [stop6.id],
      attachments: [file10.id],
    },
    // 53. Agosto
    {
      code: "26.08.23_TBAR(NM)T",
      type: "T",
      description:
        "Olor a gas detectado por técnico; la válvula reguladora fue cerrada sin superar límites permitidos.",
      incidentDateTime: new Date("2026-08-23T14:30:00.000Z"),
      location: "Planta Principal - Manifold de Gases",
      area: "Welding",
      departmentId: deptDoor.id,
      managerId: manager2.id,
      machineEquipment: "Regulador de Presión Air Liquide",
      severityId: sevNm.id,
      shopAxisId: shopWelding.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryNone.id,
      yokotenRankId: yokotenPlant.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobProduction.id,
      workstationName: "WS-WELD-53",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-08-23T14:30:00.000Z"),
      updatedBy: hse1.id,
      involvedEmployees: [tm3.id],
      involvedExternalPeople: [],
      witnessEmployees: [tl2.id],
      witnessExternalPeople: [ext2.id],
      classifications: [stop5.id],
      attachments: [],
    },
    // 54. Septiembre
    {
      code: "26.09.08_TBAR(NM)T",
      type: "T",
      description:
        "Sistema de detección láser BlueSpot activó advertencia visual deteniendo el equipo a 3 metros.",
      incidentDateTime: new Date("2026-09-08T11:00:00.000Z"),
      location: "Planta Principal - Cruce Bahía C y D",
      area: "Despacho",
      departmentId: deptPc.id,
      managerId: manager1.id,
      machineEquipment: "Autoelevador Eléctrico Linde E20",
      severityId: sevNm.id,
      shopAxisId: shopDespacho.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryNone.id,
      yokotenRankId: yokotenPlant.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobForklift.id,
      workstationName: "WS-DESP-54",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-09-08T11:00:00.000Z"),
      updatedBy: hse2.id,
      involvedEmployees: [tm4.id],
      involvedExternalPeople: [ext3.id],
      witnessEmployees: [gl1.id],
      witnessExternalPeople: [],
      classifications: [stop3.id],
      attachments: [],
    },
    // 55. Septiembre
    {
      code: "26.09.22_TBAR(NM)T",
      type: "T",
      description:
        "Cierre de seguridad no trabó correctamente dejando expuesto el gabinete con tensión de 380V.",
      incidentDateTime: new Date("2026-09-22T16:15:00.000Z"),
      location: "Planta Principal - Pasillo de Inyección",
      area: "Inyectora",
      departmentId: deptDoor.id,
      managerId: manager2.id,
      machineEquipment: "Tablero Seccional de Fuerza Rittal",
      severityId: sevNm.id,
      shopAxisId: shopInyectora.id,
      operationProcedureId: procPreventive.id,
      workClassificationId: workMaintenance.id,
      degreeOfInjuryId: injuryNone.id,
      yokotenRankId: yokotenPlant.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobMaintenance.id,
      workstationName: "WS-INYE-55",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-09-22T16:15:00.000Z"),
      updatedBy: hse1.id,
      involvedEmployees: [tm2.id],
      involvedExternalPeople: [],
      witnessEmployees: [tl3.id],
      witnessExternalPeople: [],
      classifications: [stop4.id],
      attachments: [file8.id],
    },
    // 56. Octubre
    {
      code: "26.10.12_TBAR(NM)T",
      type: "T",
      description:
        "Bidón de aceite de 200 litros se deslizó del carro de traslado sin vertido al estar sellado.",
      incidentDateTime: new Date("2026-10-12T09:40:00.000Z"),
      location: "Planta Principal - Bahía Mantenimiento",
      area: "Mantenimiento",
      departmentId: deptCalidad.id,
      managerId: manager1.id,
      machineEquipment: "Carro Portatambor Mecánico",
      severityId: sevNm.id,
      shopAxisId: shopDespacho.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryNone.id,
      yokotenRankId: yokotenStation.id,
      employmentTypeId: empContract.id,
      workFrequencyId: freqWeekly.id,
      jobTypeId: jobProduction.id,
      workstationName: "WS-MANT-56",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-10-12T09:40:00.000Z"),
      updatedBy: hse2.id,
      involvedEmployees: [tm10.id],
      involvedExternalPeople: [ext5.id],
      witnessEmployees: [tl2.id],
      witnessExternalPeople: [],
      classifications: [stop6.id],
      attachments: [],
    },
    // 57. Octubre
    {
      code: "26.10.24_TBAR(NM)T",
      type: "T",
      description:
        "Inversión de fases en motor trifásico provocó retroceso del transportador en parada técnica.",
      incidentDateTime: new Date("2026-10-24T15:00:00.000Z"),
      location: "Planta Principal - Bahía Asientos",
      area: "Asientos",
      departmentId: deptSeat.id,
      managerId: manager2.id,
      machineEquipment: "Motorreductor SEW-Eurodrive",
      severityId: sevNm.id,
      shopAxisId: shopEnsamblaje.id,
      operationProcedureId: procCorrective.id,
      workClassificationId: workMaintenance.id,
      degreeOfInjuryId: injuryNone.id,
      yokotenRankId: yokotenLine.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqMonthly.id,
      jobTypeId: jobMaintenance.id,
      workstationName: "WS-SEAT-57",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: false,
      updatedAt: new Date("2026-10-27T11:00:00.000Z"),
      updatedBy: hse2.id,
      involvedEmployees: [tm2.id],
      involvedExternalPeople: [],
      witnessEmployees: [gl2.id],
      witnessExternalPeople: [],
      classifications: [stop1.id],
      attachments: [],
    },
    // 58. Noviembre
    {
      code: "26.11.10_TBAR(NM)T",
      type: "T",
      description: "Sensor de vibración paró extractor de humos antes de deformación del impulsor.",
      incidentDateTime: new Date("2026-11-10T08:50:00.000Z"),
      location: "Planta Principal - Techo Nave Welding",
      area: "Welding",
      departmentId: deptDoor.id,
      managerId: manager1.id,
      machineEquipment: "Extractor Centrífugo Soler & Palau",
      severityId: sevNm.id,
      shopAxisId: shopWelding.id,
      operationProcedureId: procPreventive.id,
      workClassificationId: workMaintenance.id,
      degreeOfInjuryId: injuryNone.id,
      yokotenRankId: yokotenPlant.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqMonthly.id,
      jobTypeId: jobMaintenance.id,
      workstationName: "WS-WELD-58",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-10-24T15:00:00.000Z"),
      updatedBy: hse2.id,
      involvedEmployees: [tm2.id],
      involvedExternalPeople: [ext6.id],
      witnessEmployees: [tl2.id],
      witnessExternalPeople: [],
      classifications: [stop1.id],
      attachments: [],
    },
    // 59. Noviembre
    {
      code: "26.09.22_TBAR(NM)T",
      type: "T",
      description:
        "Operador de plataforma elevadora rozó conducto de ventilación por no observar gálibo superior.",
      incidentDateTime: new Date("2026-09-22T13:10:00.000Z"),
      location: "Planta Principal - Bahía Ensamble",
      area: "Ensamblaje",
      departmentId: deptHeadliner.id,
      managerId: manager2.id,
      machineEquipment: "Plataforma Tijera JLG 2630ES",
      severityId: sevNm.id,
      shopAxisId: shopEnsamblaje.id,
      operationProcedureId: procNonStandard.id,
      workClassificationId: workMaintenance.id,
      degreeOfInjuryId: injuryNone.id,
      yokotenRankId: yokotenPlant.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqOccasional.id,
      jobTypeId: jobMaintenance.id,
      workstationName: "WS-ENS-59",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-09-22T13:10:00.000Z"),
      updatedBy: hse1.id,
      involvedEmployees: [tm2.id],
      involvedExternalPeople: [],
      witnessEmployees: [tl1.id],
      witnessExternalPeople: [],
      classifications: [stop2.id],
      attachments: [file9.id],
    },
    // 60. Diciembre
    {
      code: "26.11.02_TBAR(NM)T",
      type: "T",
      description:
        "Técnico rearmó barrera fotoeléctrica sin cerciorarse de despeje total de la zona.",
      incidentDateTime: new Date("2026-11-02T11:30:00.000Z"),
      location: "Planta Principal - Bahía Calidad",
      area: "Calidad",
      departmentId: deptCalidad.id,
      managerId: manager1.id,
      machineEquipment: "Barrera Óptica de Seguridad Sick deTec4",
      severityId: sevNm.id,
      shopAxisId: shopEnsamblaje.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryNone.id,
      yokotenRankId: yokotenStation.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobQuality.id,
      workstationName: "WS-CAL-60",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date("2026-11-02T11:30:00.000Z"),
      updatedBy: hse2.id,
      involvedEmployees: [tm6.id],
      involvedExternalPeople: [ext4.id],
      witnessEmployees: [gl1.id],
      witnessExternalPeople: [],
      classifications: [stop1.id],
      attachments: [],
    },
    // 61. Diciembre
    {
      code: "26.09.28_TBAR(NM)T",
      type: "T",
      description:
        "Patinamiento en rampa de acceso provocó desaceleración tardía contra tope de muelle.",
      incidentDateTime: new Date("2026-09-28T16:00:00.000Z"),
      location: "Planta Principal - Dársena de Despacho",
      area: "Despacho",
      departmentId: deptPc.id,
      managerId: manager2.id,
      machineEquipment: "Transpaleta Eléctrica Linde T20",
      severityId: sevNm.id,
      shopAxisId: shopDespacho.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryNone.id,
      yokotenRankId: yokotenPlant.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobForklift.id,
      workstationName: "WS-DESP-61",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: false,
      updatedAt: new Date("2026-12-29T10:00:00.000Z"),
      updatedBy: hse2.id,
      involvedEmployees: [tm4.id],
      involvedExternalPeople: [ext3.id],
      witnessEmployees: [gl1.id],
      witnessExternalPeople: [],
      classifications: [stop3.id],
      attachments: [file10.id],
    },
    // 62. Incidente reciente (hace 4 días)
    {
      code: "26.12.03_TBAR(NM)T",
      type: "T",
      description:
        "Deslizamiento leve de zorra manual sobre piso húmedo en pasillo de ingreso a pintura.",
      incidentDateTime: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
      location: "Planta Principal - Pasillo Pintura",
      area: "Pintura",
      departmentId: deptSeat.id,
      managerId: manager2.id,
      machineEquipment: "Zorra Manual Hidráulica",
      severityId: sevNm.id,
      shopAxisId: shopDespacho.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryNone.id,
      yokotenRankId: yokotenPlant.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobForklift.id,
      workstationName: "WS-PINT-62",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
      updatedBy: hse1.id,
      involvedEmployees: [tm1.id],
      involvedExternalPeople: [],
      witnessEmployees: [gl1.id],
      witnessExternalPeople: [],
      classifications: [stop1.id],
      attachments: [],
    },
    // 63. Incidente reciente (hace 2 días)
    {
      code: "26.12.05_TBAR(FA)T",
      type: "T",
      description:
        "Pequeño corte superficial en dedo índice durante el desembalaje de insumos en recepción.",
      incidentDateTime: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      location: "Planta Principal - Recepción",
      area: "Despacho",
      departmentId: deptPc.id,
      managerId: manager2.id,
      machineEquipment: "Cutter de seguridad retráctil",
      severityId: sevFa.id,
      shopAxisId: shopDespacho.id,
      operationProcedureId: procStandard.id,
      workClassificationId: workRoutine.id,
      degreeOfInjuryId: injuryNone.id,
      yokotenRankId: yokotenPlant.id,
      employmentTypeId: empFullTime.id,
      workFrequencyId: freqDaily.id,
      jobTypeId: jobForklift.id,
      workstationName: "WS-DESP-63",
      isGrabable: false,
      isPrivacyCase: false,
      isOffsite: false,
      active: true,
      updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      updatedBy: hse2.id,
      involvedEmployees: [tm5.id],
      involvedExternalPeople: [],
      witnessEmployees: [tl1.id],
      witnessExternalPeople: [],
      classifications: [stop2.id],
      attachments: [],
    },
  ];

  for (const inc of incidentsData) {
    const {
      involvedEmployees,
      involvedExternalPeople,
      witnessEmployees,
      witnessExternalPeople,
      classifications,
      attachments,
      ...data
    } = inc;

    await prisma.incident.create({
      data: {
        versions: {
          create: {
            ...data,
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
            classifications: {
              connect: classifications.map((id) => ({ id })),
            },
            attachments: {
              connect: attachments.map((id) => ({ id })),
            },
          },
        },
      },
    });
  }

  console.log("63 incidentes creados con éxito.");

  const rollerIncidents = await prisma.incident.findMany({
    where: { versions: { some: { code: "26.07.14_TBAR(FA)T" } } },
    include: {
      versions: {
        orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
        take: 1,
        select: { code: true, active: true },
      },
    },
  });
  const rollerIncident = rollerIncidents.find(
    (incident) =>
      incident.versions[0]?.code === "26.07.14_TBAR(FA)T" && incident.versions[0].active,
  );
  const approvedObservationCodes = [
    "OBS-2026-006",
    "OBS-2026-009",
    "OBS-2026-011",
    "OBS-2026-013",
    "OBS-2026-014",
  ];
  const approvedObservations = await prisma.quickObservation.findMany({
    where: {
      code: { in: approvedObservationCodes },
      status: "aprobado",
      deletedAt: null,
    },
    orderBy: { code: "asc" },
    select: { id: true, code: true },
  });
  const observationIdByCode = new Map(
    approvedObservations.map((observation) => [observation.code, observation.id]),
  );
  const getObservationId = (code: string) => {
    const id = observationIdByCode.get(code);

    if (id === undefined) {
      throw new Error(`No se encontró la observación aprobada ${code} para crear las acciones.`);
    }

    return id;
  };

  if (!rollerIncident || approvedObservations.length !== approvedObservationCodes.length) {
    throw new Error("No se encontraron todos los eventos elegibles para crear las acciones.");
  }

  const actionsData = [
    {
      description:
        "Fabricar e instalar una protección fija que impida el acceso a los rodillos durante el movimiento de carrocerías.",
      responsibleIds: [tm4.id, gl1.id],
      incidentIds: [rollerIncident.id],
      quickObservationIds: [],
      attachmentIds: [file8.id],
      states: [
        {
          state: "abierta",
          notes: null,
          updatedAt: new Date("2026-07-15T12:00:00.000Z"),
          updatedBy: hse1.id,
          attachmentIds: [],
        },
      ],
    },
    {
      description:
        "Asegurar el anclaje de la luminaria auxiliar y verificar que no queden elementos sueltos sobre el pasillo.",
      responsibleIds: [tm6.id],
      incidentIds: [],
      quickObservationIds: [getObservationId("OBS-2026-006")],
      attachmentIds: [file4.id],
      states: [
        {
          state: "abierta",
          notes: null,
          updatedAt: new Date("2026-05-20T12:00:00.000Z"),
          updatedBy: hse1.id,
          attachmentIds: [],
        },
        {
          state: "en_revision",
          notes: null,
          updatedAt: new Date("2026-05-23T14:00:00.000Z"),
          updatedBy: tm6.id,
          attachmentIds: [file2.id],
        },
      ],
    },
    {
      description:
        "Sustituir la manguera fisurada, revisar sus conexiones y documentar una prueba de estanqueidad.",
      responsibleIds: [tm7.id, tl1.id],
      incidentIds: [],
      quickObservationIds: [getObservationId("OBS-2026-011")],
      attachmentIds: [file5.id],
      states: [
        {
          state: "abierta",
          notes: null,
          updatedAt: new Date("2026-09-03T12:00:00.000Z"),
          updatedBy: hse2.id,
          attachmentIds: [],
        },
        {
          state: "en_revision",
          notes: null,
          updatedAt: new Date("2026-09-06T12:00:00.000Z"),
          updatedBy: tm7.id,
          attachmentIds: [file7.id],
        },
      ],
    },
    {
      description:
        "Instalar una canaleta resistente y ordenar los cables de los torquímetros fuera de la zona de paso.",
      responsibleIds: [tm6.id],
      incidentIds: [],
      quickObservationIds: [getObservationId("OBS-2026-014")],
      attachmentIds: [file1.id],
      states: [
        {
          state: "abierta",
          notes: null,
          updatedAt: new Date("2026-11-05T12:00:00.000Z"),
          updatedBy: hse1.id,
          attachmentIds: [],
        },
        {
          state: "en_revision",
          notes: null,
          updatedAt: new Date("2026-11-08T12:00:00.000Z"),
          updatedBy: tm6.id,
          attachmentIds: [file7.id],
        },
        {
          state: "aprobada",
          notes: "Se verificó la instalación y la liberación del paso.",
          updatedAt: new Date("2026-11-15T15:00:00.000Z"),
          updatedBy: hse2.id,
          attachmentIds: [file9.id],
        },
      ],
    },
    {
      description:
        "Reparar el gatillo de la herramienta neumática y verificar su retorno seguro antes de volver a utilizarla.",
      responsibleIds: [tm9.id, gl2.id],
      incidentIds: [],
      quickObservationIds: [getObservationId("OBS-2026-009")],
      attachmentIds: [file2.id],
      states: [
        {
          state: "abierta",
          notes: null,
          updatedAt: new Date("2026-09-10T12:00:00.000Z"),
          updatedBy: hse1.id,
          attachmentIds: [],
        },
        {
          state: "en_revision",
          notes: null,
          updatedAt: new Date("2026-09-13T12:00:00.000Z"),
          updatedBy: tm9.id,
          attachmentIds: [file7.id],
        },
        {
          state: "rechazada",
          notes: "La reparación no incluye una verificación del retorno del gatillo.",
          updatedAt: new Date("2026-09-17T15:00:00.000Z"),
          updatedBy: hse2.id,
          attachmentIds: [file9.id],
        },
        {
          state: "en_revision",
          notes: "Se ajustó el mecanismo y se documentó la prueba de retorno.",
          updatedAt: new Date("2026-09-24T12:00:00.000Z"),
          updatedBy: tm9.id,
          attachmentIds: [file10.id],
        },
        {
          state: "rechazada",
          notes: "La prueba no demuestra que el gatillo vuelva a su posición inicial.",
          updatedAt: new Date("2026-09-28T15:00:00.000Z"),
          updatedBy: hse1.id,
          attachmentIds: [file3.id],
        },
      ],
    },
    {
      description:
        "Instalar un tope de goma nuevo en la dársena y verificar su fijación con una inspección conjunta de despacho y HSE.",
      responsibleIds: [tm4.id, gl1.id],
      incidentIds: [],
      quickObservationIds: [getObservationId("OBS-2026-013")],
      attachmentIds: [file4.id, file10.id],
      states: [
        {
          state: "abierta",
          notes: null,
          updatedAt: new Date("2026-11-08T12:00:00.000Z"),
          updatedBy: hse2.id,
          attachmentIds: [],
        },
        {
          state: "en_revision",
          notes: null,
          updatedAt: new Date("2026-11-12T12:00:00.000Z"),
          updatedBy: tm4.id,
          attachmentIds: [file7.id],
        },
        {
          state: "aprobada",
          notes: "Tope instalado y fijación verificada durante la inspección.",
          updatedAt: new Date("2026-11-19T15:00:00.000Z"),
          updatedBy: hse1.id,
          attachmentIds: [file9.id],
        },
      ],
    },
  ];

  for (const [index, action] of actionsData.entries()) {
    await prisma.action.create({
      data: {
        code: `AC-2026-${String(index + 1).padStart(6, "0")}`,
        versions: {
          create: {
            description: action.description,
            dueDate: new Date(action.states[0].updatedAt.getTime() + 14 * 24 * 60 * 60 * 1000),
            updatedAt: action.states[0].updatedAt,
            updatedBy: action.states[0].updatedBy,
            responsibles: {
              connect: action.responsibleIds.map((id) => ({ id })),
            },
            incidents: {
              connect: action.incidentIds.map((id) => ({ id })),
            },
            quickObservations: {
              connect: action.quickObservationIds.map((id) => ({ id })),
            },
            attachments: {
              connect: action.attachmentIds.map((id) => ({ id })),
            },
          },
        },
        states: {
          create: action.states.map((state) => ({
            state: state.state,
            notes: state.notes,
            updatedAt: state.updatedAt,
            updatedBy: state.updatedBy,
            attachments: {
              connect: state.attachmentIds.map((id) => ({ id })),
            },
          })),
        },
      },
    });
  }

  console.log("6 acciones creadas con éxito.");

  // 9. Plantillas y Evaluaciones BOS
  console.log("Creando plantillas y evaluaciones BOS...");

  const bosTpl1 = await prisma.bosTemplate.create({
    data: {
      code: "BOS-0001",
      versions: {
        create: {
          title: "Uso de EPP en Línea de Producción",
          description:
            "Observación conductual de uso correcto de elementos de protección personal.",
          active: true,
          updatedAt: new Date("2026-03-01T10:00:00.000Z"),
          updatedBy: hse1.id,
          items: {
            create: [
              { order: 1, criticalBehavior: "Utiliza protección ocular durante toda la tarea" },
              { order: 2, criticalBehavior: "Utiliza protección auditiva en zonas señalizadas" },
            ],
          },
        },
      },
    },
    include: { versions: { include: { items: true } } },
  });

  const bosTpl1V2 = await prisma.bosTemplateVersion.create({
    data: {
      bosTemplateId: bosTpl1.id,
      title: "Uso de EPP en Línea de Producción",
      description:
        "Observación conductual de uso correcto de elementos de protección personal y calzado.",
      active: true,
      updatedAt: new Date("2026-03-10T10:00:00.000Z"),
      updatedBy: hse1.id,
      items: {
        create: [
          { order: 1, criticalBehavior: "Utiliza protección ocular durante toda la tarea" },
          { order: 2, criticalBehavior: "Utiliza protección auditiva en zonas señalizadas" },
          { order: 3, criticalBehavior: "Utiliza guantes anticorte al manipular chapa" },
        ],
      },
    },
    include: { items: true },
  });

  const bosTpl2 = await prisma.bosTemplate.create({
    data: {
      code: "BOS-0002",
      versions: {
        create: {
          title: "Ergonomía y Manipulación Manual de Cargas",
          description: "Evaluación de posturas seguras y uso de ayudas mecánicas.",
          active: true,
          updatedAt: new Date("2026-03-05T10:00:00.000Z"),
          updatedBy: hse2.id,
          items: {
            create: [
              { order: 1, criticalBehavior: "Flexiona las rodillas al levantar cargas del suelo" },
              { order: 2, criticalBehavior: "Evita giros de tronco con carga en brazos" },
            ],
          },
        },
      },
    },
    include: { versions: { include: { items: true } } },
  });

  await prisma.bosTemplate.create({
    data: {
      code: "BOS-0003",
      versions: {
        create: {
          title: "Checklist Antiguo de Soldadura",
          description: "Plantilla discontinuada reemplazada por estándar corporativo.",
          active: false,
          updatedAt: new Date("2026-02-01T10:00:00.000Z"),
          updatedBy: hse1.id,
          items: {
            create: [{ order: 1, criticalBehavior: "Verifica extracción de humos encendida" }],
          },
        },
      },
    },
  });

  const bosEval1 = await prisma.bosEvaluation.create({
    data: {
      bosTemplateId: bosTpl1.id,
      bosTemplateVersionId: bosTpl1V2.id,
      evaluatorId: tl1.id,
      observedId: tm1.id,
      departmentId: deptHeadliner.id,
      evaluationDate: new Date("2026-03-12T09:30:00.000Z"),
      comments: "Buen cumplimiento general; reforzar uso de guantes al inicio del turno.",
      responses: {
        create: [
          { bosItemId: bosTpl1V2.items[0].id, frequency: 5 },
          { bosItemId: bosTpl1V2.items[1].id, frequency: 4 },
          { bosItemId: bosTpl1V2.items[2].id, frequency: 3 },
        ],
      },
    },
  });

  const bosEval2 = await prisma.bosEvaluation.create({
    data: {
      bosTemplateId: bosTpl1.id,
      bosTemplateVersionId: bosTpl1V2.id,
      evaluatorId: tl2.id,
      observedId: tm2.id,
      departmentId: deptDoor.id,
      evaluationDate: new Date("2026-03-14T11:00:00.000Z"),
      comments: "Se observa necesidad de capacitación en protección auditiva.",
      responses: {
        create: [
          { bosItemId: bosTpl1V2.items[0].id, frequency: 4 },
          { bosItemId: bosTpl1V2.items[1].id, frequency: 2 },
          { bosItemId: bosTpl1V2.items[2].id, frequency: 4 },
        ],
      },
    },
  });

  await prisma.bosEvaluation.create({
    data: {
      bosTemplateId: bosTpl2.id,
      bosTemplateVersionId: bosTpl2.versions[0].id,
      evaluatorId: gl1.id,
      observedId: tm4.id,
      departmentId: deptPc.id,
      evaluationDate: new Date("2026-03-16T15:15:00.000Z"),
      comments: "Excelente postura durante la estiba.",
      responses: {
        create: [
          { bosItemId: bosTpl2.versions[0].items[0].id, frequency: 5 },
          { bosItemId: bosTpl2.versions[0].items[1].id, frequency: 5 },
        ],
      },
    },
  });

  await prisma.bosEvaluation.create({
    data: {
      bosTemplateId: bosTpl2.id,
      bosTemplateVersionId: bosTpl2.versions[0].id,
      evaluatorId: hse1.id,
      observedId: tm5.id,
      departmentId: deptSeat.id,
      evaluationDate: new Date("2026-03-18T10:00:00.000Z"),
      responses: {
        create: [
          { bosItemId: bosTpl2.versions[0].items[0].id, frequency: 4 },
          { bosItemId: bosTpl2.versions[0].items[1].id, frequency: 4 },
        ],
      },
    },
  });

  // Evaluaciones BOS recientes (últimos 7 días)
  await prisma.bosEvaluation.create({
    data: {
      bosTemplateId: bosTpl1.id,
      bosTemplateVersionId: bosTpl1V2.id,
      evaluatorId: hse1.id,
      observedId: tm1.id,
      departmentId: deptSeat.id,
      evaluationDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      comments: "Uso correcto de protección respiratoria y ocular.",
      responses: {
        create: [
          { bosItemId: bosTpl1V2.items[0].id, frequency: 5 },
          { bosItemId: bosTpl1V2.items[1].id, frequency: 5 },
          { bosItemId: bosTpl1V2.items[2].id, frequency: 4 },
        ],
      },
    },
  });

  await prisma.bosEvaluation.create({
    data: {
      bosTemplateId: bosTpl2.id,
      bosTemplateVersionId: bosTpl2.versions[0].id,
      evaluatorId: gl1.id,
      observedId: tm4.id,
      departmentId: deptPc.id,
      evaluationDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      comments: "Buena técnica de levantamiento manual.",
      responses: {
        create: [
          { bosItemId: bosTpl2.versions[0].items[0].id, frequency: 5 },
          { bosItemId: bosTpl2.versions[0].items[1].id, frequency: 4 },
        ],
      },
    },
  });

  await prisma.bosEvaluation.create({
    data: {
      bosTemplateId: bosTpl1.id,
      bosTemplateVersionId: bosTpl1V2.id,
      evaluatorId: hse2.id,
      observedId: tm6.id,
      departmentId: deptSeat.id,
      evaluationDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      comments: "Se reforzó el uso de guantes anticorte en línea.",
      responses: {
        create: [
          { bosItemId: bosTpl1V2.items[0].id, frequency: 4 },
          { bosItemId: bosTpl1V2.items[1].id, frequency: 3 },
          { bosItemId: bosTpl1V2.items[2].id, frequency: 5 },
        ],
      },
    },
  });

  // Acción vinculada a múltiples evaluaciones BOS
  await prisma.action.create({
    data: {
      code: "AC-2026-000007",
      versions: {
        create: {
          description:
            "Realizar charla de 5 minutos sobre uso obligatorio de protección auditiva y guantes anticorte.",
          dueDate: new Date("2026-03-29T12:00:00-03:00"),
          updatedAt: new Date("2026-03-15T08:00:00.000Z"),
          updatedBy: hse1.id,
          responsibles: {
            connect: [{ id: tl1.id }, { id: tl2.id }],
          },
          bosEvaluations: {
            connect: [{ id: bosEval1.id }, { id: bosEval2.id }],
          },
        },
      },
      states: {
        create: {
          state: "abierta",
          updatedAt: new Date("2026-03-15T08:00:00.000Z"),
          updatedBy: hse1.id,
        },
      },
    },
  });

  await prisma.action.create({
    data: {
      code: "AC-2026-000008",
      versions: {
        create: {
          description:
            "Verificar señalización de salidas de emergencia y liberar pasillos de circulación en sector de armado.",
          dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          updatedAt: new Date(),
          updatedBy: hse1.id,
          responsibles: {
            connect: [{ id: tl1.id }],
          },
          bosEvaluations: {
            connect: [{ id: bosEval1.id }],
          },
        },
      },
      states: {
        create: {
          state: "abierta",
          updatedAt: new Date(),
          updatedBy: hse1.id,
        },
      },
    },
  });

  await prisma.action.create({
    data: {
      code: "AC-2026-000009",
      versions: {
        create: {
          description:
            "Reemplazar luminarias defectuosas en rampa de carga e incorporar evidencia fotográfica de la medición lumínica.",
          dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
          updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
          updatedBy: hse1.id,
          responsibles: {
            connect: [{ id: tl2.id }],
          },
          bosEvaluations: {
            connect: [{ id: bosEval2.id }],
          },
        },
      },
      states: {
        create: [
          {
            state: "abierta",
            updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
            updatedBy: hse1.id,
          },
          {
            state: "en_revision",
            notes: "Luminarias cambiadas, se solicita verificación.",
            updatedAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
            updatedBy: tl2.id,
          },
          {
            state: "rechazada",
            notes: "Falta adjuntar el registro de medición lumínica.",
            updatedAt: new Date(),
            updatedBy: hse1.id,
          },
        ],
      },
    },
  });

  console.log("Seed completado exitosamente!");
}

main()
  .catch((e) => {
    console.error("Error ejecutando el seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
