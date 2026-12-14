import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';
import {
  DiaSemana,
  EstadoInscripcion,
  EstadoUsuario,
  Rol,
} from '../src/generated/prisma/enums.js';
import bcrypt from 'bcryptjs';

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});
const prisma = new PrismaClient({ adapter });

const hora = (hhmm: string) => new Date(`1970-01-01T${hhmm}:00.000Z`);

async function main() {
  console.log('🧹 Limpiando base de datos...');
  await prisma.$executeRawUnsafe(`
    TRUNCATE TABLE
      pagos,
      obligaciones,
      inscripciones,
      matriculas,
      horarios,
      grupos,
      materias,
      periodos,
      estudiantes,
      docentes,
      tutores,
      usuarios
    RESTART IDENTITY CASCADE;
  `);

  console.log('🌱 Sembrando escenario de pruebas para inscripciones...');
  const password = await bcrypt.hash('pass1234', 10);

  // 1. Usuarios
  const admin = await prisma.usuario.create({
    data: {
      rol: Rol.ADMINISTRADOR,
      email: 'admin@sgaf.com',
      password,
      nombre_completo: 'Administrador Prueba',
      estado_operativo: EstadoUsuario.ACTIVO,
    },
  });

  const recepcionista = await prisma.usuario.create({
    data: {
      rol: Rol.RECEPCIONISTA,
      email: 'recepcion@sgaf.com',
      password,
      nombre_completo: 'Recepcionista Prueba',
      estado_operativo: EstadoUsuario.ACTIVO,
    },
  });

  const docenteUser = await prisma.usuario.create({
    data: {
      rol: Rol.DOCENTE,
      email: 'docente@sgaf.com',
      password,
      nombre_completo: 'Docente Prueba',
      estado_operativo: EstadoUsuario.ACTIVO,
    },
  });

  const estActivoUser = await prisma.usuario.create({
    data: {
      rol: Rol.ESTUDIANTE,
      email: 'est.activo@sgaf.com',
      password,
      nombre_completo: 'Estudiante Activo',
      estado_operativo: EstadoUsuario.ACTIVO,
    },
  });

  const estPendienteUser = await prisma.usuario.create({
    data: {
      rol: Rol.ESTUDIANTE,
      email: 'est.pendiente@sgaf.com',
      password,
      nombre_completo: 'Estudiante Pendiente',
      estado_operativo: EstadoUsuario.PENDIENTE,
    },
  });

  const estMoraUser = await prisma.usuario.create({
    data: {
      rol: Rol.ESTUDIANTE,
      email: 'est.mora@sgaf.com',
      password,
      nombre_completo: 'Estudiante Mora',
      estado_operativo: EstadoUsuario.SUSPENDIDO_MORA,
    },
  });

  const estOcupanteUser = await prisma.usuario.create({
    data: {
      rol: Rol.ESTUDIANTE,
      email: 'est.ocupante@sgaf.com',
      password,
      nombre_completo: 'Estudiante Ocupante Cupo',
      estado_operativo: EstadoUsuario.ACTIVO,
    },
  });

  // 2. Docente y Tutores/Estudiantes
  await prisma.docente.create({
    data: {
      id: docenteUser.id,
      especialidad: 'Ciencias',
      fecha_contratacion: new Date('2026-01-15T00:00:00.000Z'),
    },
  });

  const tutor = await prisma.tutor.create({
    data: { nombre_completo: 'Tutor General' },
  });

  await prisma.estudiante.createMany({
    data: [
      { id: estActivoUser.id, id_tutor: tutor.id, codigo_matricula: 'EST-2026-0001' },
      { id: estPendienteUser.id, id_tutor: tutor.id, codigo_matricula: 'EST-2026-0002' },
      { id: estMoraUser.id, id_tutor: tutor.id, codigo_matricula: 'EST-2026-0003' },
      { id: estOcupanteUser.id, id_tutor: tutor.id, codigo_matricula: 'EST-2026-0004' },
    ],
  });

  // 3. Periodos
  const periodoInactivo = await prisma.periodo.create({
    data: {
      nombre: '2026-I (Inactivo)',
      fecha_inicio: new Date('2026-03-01T00:00:00.000Z'),
      fecha_fin: new Date('2026-06-30T00:00:00.000Z'),
      limite_creditos: 20,
      estado: false,
    },
  });

  const periodoActivo = await prisma.periodo.create({
    data: {
      nombre: '2026-II (Activo)',
      fecha_inicio: new Date('2026-08-01T00:00:00.000Z'),
      fecha_fin: new Date('2026-11-30T00:00:00.000Z'),
      limite_creditos: 10,
      estado: true,
    },
  });

  // 4. Materias
  const calculo = await prisma.materia.create({
    data: {
      nombre: 'Cálculo I',
      creditos: 4,
      costo_inscripcion: 50,
      costo_mensualidad: 100,
    },
  });

  const fisica = await prisma.materia.create({
    data: {
      nombre: 'Física I',
      creditos: 4,
      costo_inscripcion: 50,
      costo_mensualidad: 100,
    },
  });

  const programacion = await prisma.materia.create({
    data: {
      nombre: 'Programación I',
      creditos: 4,
      costo_inscripcion: 60,
      costo_mensualidad: 120,
    },
  });

  const ingles = await prisma.materia.create({
    data: {
      nombre: 'Inglés I',
      creditos: 2,
      costo_inscripcion: 30,
      costo_mensualidad: 80,
    },
  });

  // 5. Grupos y Horarios
  const gInactivo = await prisma.grupo.create({
    data: {
      id_materia: calculo.id,
      id_periodo: periodoInactivo.id,
      id_docente: docenteUser.id,
      codigo: 'MAT-INACT',
      aula: 'A-100',
      cupo_maximo: 20,
      horarios: {
        create: {
          dia_semana: DiaSemana.LUNES,
          hora_inicio: hora('08:00'),
          hora_fin: hora('10:00'),
        },
      },
    },
  });

  const gMatA = await prisma.grupo.create({
    data: {
      id_materia: calculo.id,
      id_periodo: periodoActivo.id,
      id_docente: docenteUser.id,
      codigo: 'MAT-A',
      aula: 'A-101',
      cupo_maximo: 20,
      horarios: {
        create: {
          dia_semana: DiaSemana.LUNES,
          hora_inicio: hora('08:00'),
          hora_fin: hora('10:00'),
        },
      },
    },
  });

  const gMatB = await prisma.grupo.create({
    data: {
      id_materia: calculo.id,
      id_periodo: periodoActivo.id,
      id_docente: docenteUser.id,
      codigo: 'MAT-B',
      aula: 'A-102',
      cupo_maximo: 20,
      horarios: {
        create: {
          dia_semana: DiaSemana.MARTES,
          hora_inicio: hora('08:00'),
          hora_fin: hora('10:00'),
        },
      },
    },
  });

  const gFisA = await prisma.grupo.create({
    data: {
      id_materia: fisica.id,
      id_periodo: periodoActivo.id,
      id_docente: docenteUser.id,
      codigo: 'FIS-A',
      aula: 'B-201',
      cupo_maximo: 20,
      horarios: {
        create: {
          dia_semana: DiaSemana.LUNES,
          hora_inicio: hora('09:00'),
          hora_fin: hora('11:00'),
        },
      },
    },
  });

  const gFisB = await prisma.grupo.create({
    data: {
      id_materia: fisica.id,
      id_periodo: periodoActivo.id,
      id_docente: docenteUser.id,
      codigo: 'FIS-B',
      aula: 'B-202',
      cupo_maximo: 20,
      horarios: {
        create: {
          dia_semana: DiaSemana.LUNES,
          hora_inicio: hora('10:00'),
          hora_fin: hora('12:00'),
        },
      },
    },
  });

  const gProA = await prisma.grupo.create({
    data: {
      id_materia: programacion.id,
      id_periodo: periodoActivo.id,
      id_docente: docenteUser.id,
      codigo: 'PRO-A',
      aula: 'LAB-1',
      cupo_maximo: 20,
      horarios: {
        create: {
          dia_semana: DiaSemana.MIERCOLES,
          hora_inicio: hora('08:00'),
          hora_fin: hora('10:00'),
        },
      },
    },
  });

  const gIngA = await prisma.grupo.create({
    data: {
      id_materia: ingles.id,
      id_periodo: periodoActivo.id,
      id_docente: docenteUser.id,
      codigo: 'ING-A',
      aula: 'C-301',
      cupo_maximo: 1,
      horarios: {
        create: {
          dia_semana: DiaSemana.JUEVES,
          hora_inicio: hora('08:00'),
          hora_fin: hora('10:00'),
        },
      },
    },
  });

  // 6. Ocupar el único cupo de ING-A
  const matOcupante = await prisma.matricula.create({
    data: {
      id_estudiante: estOcupanteUser.id,
      id_periodo: periodoActivo.id,
      estado: true,
    },
  });

  await prisma.inscripcion.create({
    data: {
      id_matricula: matOcupante.id,
      id_grupo: gIngA.id,
      estado: EstadoInscripcion.ACTIVA,
    },
  });

  console.log('\n✅ Seed de pruebas listo (password para todos: pass1234)');
  console.log('--- Usuarios ---');
  console.log({
    recepcionista: { id: recepcionista.id, email: recepcionista.email },
    estActivo: { id: estActivoUser.id, email: estActivoUser.email },
    estPendiente: { id: estPendienteUser.id, email: estPendienteUser.email },
    estMora: { id: estMoraUser.id, email: estMoraUser.email },
  });
  console.log('--- Grupos ---');
  console.log({
    MAT_INACT: gInactivo.id,
    MAT_A: gMatA.id,
    MAT_B: gMatB.id,
    FIS_A_choca_MAT_A: gFisA.id,
    FIS_B_consecutivo_MAT_A: gFisB.id,
    PRO_A_supera_10_cred: gProA.id,
    ING_A_cupo_lleno: gIngA.id,
  });
}

main()
  .catch((e) => {
    console.error('❌ Error en seed-inscripciones:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
