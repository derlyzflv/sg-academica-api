import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';
import { EstadoUsuario } from '../generated/prisma/enums.js';
import type { CreateTutorDto } from '../tutores/dto/create-tutor.dto.js';

const estudianteSelect = {
  id: true,
  codigo_matricula: true,
  usuario: {
    select: {
      nombre_completo: true,
      email: true,
      estado_operativo: true,
      fecha_creacion: true,
      fecha_aprobacion: true,
    },
  },
  tutor: {
    select: {
      nombre_completo: true,
    },
  },
} satisfies Prisma.EstudianteSelect;

@Injectable()
export class EstudiantesService {
  constructor(private readonly prisma: PrismaService) { }

  async createPostulante(
    dto: { id: number; tutor: CreateTutorDto },
    tx: Prisma.TransactionClient = this.prisma,
  ) {
    const year = new Date().getFullYear();
    const codigo_matricula = `TMP-${year}-${String(dto.id).padStart(4, '0')}`;

    return await tx.estudiante.create({
      data: {
        codigo_matricula,
        usuario: { connect: { id: dto.id } },
        tutor: { create: { nombre_completo: dto.tutor.nombre_completo } },
      },
    });
  }

  async asignarCodigoMatricula(
    id: number,
    matriculaId: number,
    tx: Prisma.TransactionClient = this.prisma,
  ) {
    const year = new Date().getFullYear();
    return await tx.estudiante.update({
      where: { id },
      data: {
        codigo_matricula: `EST-${year}-${String(matriculaId).padStart(4, '0')}`,
      },
    });
  }

  async findAll(filtros?: {
    estado_operativo?: EstadoUsuario;
    search?: string;
  }) {
    const search = filtros?.search?.trim();

    return await this.prisma.estudiante.findMany({
      orderBy: { id: 'asc' },
      where: {
        usuario: {
          fecha_eliminacion: null,
          ...(filtros?.estado_operativo !== undefined && {
            estado_operativo: filtros.estado_operativo,
          }),
        },
        ...(search && {
          OR: [
            { codigo_matricula: { contains: search, mode: 'insensitive' } },
            {
              usuario: {
                nombre_completo: { contains: search, mode: 'insensitive' },
              },
            },
            { usuario: { email: { contains: search, mode: 'insensitive' } } },
            {
              tutor: {
                nombre_completo: { contains: search, mode: 'insensitive' },
              },
            },
          ],
        }),
      },
      select: estudianteSelect,
    });
  }

  async findOne(id: number, tx: Prisma.TransactionClient = this.prisma) {
    const estudiante = await tx.estudiante.findFirst({
      where: {
        id,
        usuario: { fecha_eliminacion: null },
      },
      select: estudianteSelect,
    });
    if (!estudiante) {
      throw new NotFoundException(`El id ${id} no corresponde a un estudiante`);
    }
    return estudiante;
  }
}
