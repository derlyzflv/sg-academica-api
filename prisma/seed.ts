import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';
import { EstadoUsuario, Rol } from '../src/generated/prisma/enums.js';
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

  // Sincronizar secuencias autoincrement en PostgreSQL
  await prisma.$executeRawUnsafe(
    `SELECT setval(pg_get_serial_sequence('usuarios', 'id'), COALESCE((SELECT MAX(id) FROM usuarios), 1));`,
  );
  await prisma.$executeRawUnsafe(
    `SELECT setval(pg_get_serial_sequence('tutores', 'id'), COALESCE((SELECT MAX(id) FROM tutores), 1));`,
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
