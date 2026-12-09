import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';
import {
  ConceptoObligacion,
  EstadoObligacion,
  EstadoUsuario,
  EstadoValidacionPago,
  MetodoPago,
  Rol,
} from '../src/generated/prisma/enums.js';
import bcrypt from 'bcryptjs';

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Iniciando seed de SGAF...");
  const hashedPassword = await bcrypt.hash("pass1234", 10);

  // 1. Usuarios
  const usuarios = [
    {
      id: 1,
      rol: Rol.RECEPCIONISTA,
      email: 'alexis@sgaf.com',
      password: hashedPassword,
      nombre_completo: 'Alexis',
      estado_operativo: EstadoUsuario.ACTIVO,
      fecha_creacion: new Date('2026-12-08T08:11:45.793Z'),
    },
    {
      id: 2,
      rol: Rol.ADMINISTRADOR,
      email: 'bea@sgaf.com',
      password: hashedPassword,
      nombre_completo: 'Bea',
      estado_operativo: EstadoUsuario.PENDIENTE,
      fecha_creacion: new Date('2026-12-08T08:16:26.449Z'),
    },
    {
      id: 3,
      rol: Rol.ESTUDIANTE,
      email: 'carlos@sgaf.com',
      password: hashedPassword,
      nombre_completo: 'Carlos',
      estado_operativo: EstadoUsuario.PENDIENTE,
      fecha_creacion: new Date('2026-12-08T17:04:58.587Z'),
    },
    {
      id: 4,
      rol: Rol.DOCENTE,
      email: 'alex@sgaf.com',
      password: hashedPassword,
      nombre_completo: 'Alex',
      estado_operativo: EstadoUsuario.ACTIVO,
      fecha_creacion: new Date('2026-12-08T19:04:48.316Z'),
    },
  ];

  for (const u of usuarios) {
    await prisma.usuario.upsert({
      where: { id: u.id },
      update: {},
      create: u,
    });
  }

  // 2. Tutores
  const tutores = [
    { id: 1, nombre_completo: 'María Paredes' },
    { id: 2, nombre_completo: 'Emir Santos' },
  ];

  for (const t of tutores) {
    await prisma.tutor.upsert({
      where: { id: t.id },
      update: {},
      create: t,
    });
  }

  // 3. Estudiantes
  await prisma.estudiante.upsert({
    where: { id: 3 },
    update: {},
    create: {
      id: 3,
      id_tutor: 2,
      codigo_matricula: 'EST-2026-0003',
    },
  });

  // 4. Docentes
  await prisma.docente.upsert({
    where: { id: 4 },
    update: {},
    create: {
      id: 4,
      especialidad: 'Matemáticas',
      fecha_contratacion: new Date('2026-03-01T00:00:00.000Z'),
    },
  });

  // 5. Periodos
  const periodos = [
    {
      id: 1,
      nombre: '2026-I',
      fecha_inicio: new Date('2026-03-01T00:00:00.000Z'),
      fecha_fin: new Date('2026-07-15T00:00:00.000Z'),
      limite_creditos: 22,
      estado: false,
    },
    {
      id: 2,
      nombre: '2026-II',
      fecha_inicio: new Date('2026-08-01T00:00:00.000Z'),
      fecha_fin: new Date('2026-12-15T00:00:00.000Z'),
      limite_creditos: 22,
      estado: false,
    },
    {
      id: 3,
      nombre: '2027-I',
      fecha_inicio: new Date('2027-03-01T00:00:00.000Z'),
      fecha_fin: new Date('2027-07-15T00:00:00.000Z'),
      limite_creditos: 22,
      estado: true,
    },
  ];

  for (const p of periodos) {
    await prisma.periodo.upsert({
      where: { id: p.id },
      update: {},
      create: p,
    });
  }

  // 6. Matrículas
  await prisma.matricula.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      id_estudiante: 3,
      id_periodo: 2,
      fecha_matricula: new Date('2026-12-08T22:02:09.929Z'),
      estado: true,
    },
  });

  // 7. Obligaciones
  await prisma.obligacion.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      id_estudiante: 3,
      concepto: ConceptoObligacion.MATRICULA,
      descripcion: 'Matricula 2026-I',
      monto: 350.0,
      fecha_emision: new Date('2026-02-28T00:00:00.000Z'),
      fecha_vencimiento: new Date('2026-03-15T00:00:00.000Z'),
      estado: EstadoObligacion.PAGADO,
    },
  });

  // 8. Pagos
  await prisma.pago.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      id_obligacion: 1,
      monto: 350.0,
      metodo_pago: MetodoPago.PASARELA,
      estado_validacion: EstadoValidacionPago.APROBADO,
      fecha_pago: new Date('2026-12-09T02:11:52.540Z'),
      id_validado_por: 1,
      fecha_validacion: new Date('2026-12-09T02:13:17.229Z'),
      referencia: 'OP-987654321',
    },
  });

  // Sincronizar secuencias autoincrement en PostgreSQL
  await prisma.$executeRawUnsafe(
    `SELECT setval(pg_get_serial_sequence('usuarios', 'id'), COALESCE((SELECT MAX(id) FROM usuarios), 1));`,
  );
  await prisma.$executeRawUnsafe(
    `SELECT setval(pg_get_serial_sequence('tutores', 'id'), COALESCE((SELECT MAX(id) FROM tutores), 1));`,
  );
  await prisma.$executeRawUnsafe(
    `SELECT setval(pg_get_serial_sequence('periodos', 'id'), COALESCE((SELECT MAX(id) FROM periodos), 1));`,
  );
  await prisma.$executeRawUnsafe(
    `SELECT setval(pg_get_serial_sequence('matriculas', 'id'), COALESCE((SELECT MAX(id) FROM matriculas), 1));`,
  );
  await prisma.$executeRawUnsafe(
    `SELECT setval(pg_get_serial_sequence('obligaciones', 'id'), COALESCE((SELECT MAX(id) FROM obligaciones), 1));`,
  );
  await prisma.$executeRawUnsafe(
    `SELECT setval(pg_get_serial_sequence('pagos', 'id'), COALESCE((SELECT MAX(id) FROM pagos), 1));`,
  );

  console.log('Seed completado correctamente.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
