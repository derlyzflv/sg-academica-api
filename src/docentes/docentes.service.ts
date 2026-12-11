import { Injectable, NotFoundException } from '@nestjs/common';
import { UpdateDocenteDto } from './dto/update-docente.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';

const docenteInclude = {
  usuario: {
    omit: { password: true, fecha_eliminacion: true },
  },
} as const;

@Injectable()
export class DocentesService {
  constructor(private readonly prisma: PrismaService) { }

  async findAll(especialidad?: string) {
    return await this.prisma.docente.findMany({
      orderBy: { id: 'asc' },
      where: {
        usuario: { fecha_eliminacion: null },
        ...(especialidad && {
          especialidad: { contains: especialidad, mode: 'insensitive' },
        }),
      },
      include: docenteInclude,
    });
  }

  async findOne(id: number) {
    const docente = await this.prisma.docente.findUnique({
      where: { id },
      include: docenteInclude,
    });
    if (!docente) {
      throw new NotFoundException(`El docente con id ${id} no existe`);
    }
    return docente;
  }

  async update(id: number, updateDocenteDto: UpdateDocenteDto) {
    await this.findOne(id);
    const { especialidad, fecha_contratacion } = updateDocenteDto;

    return await this.prisma.docente.update({
      where: { id },
      data: {
        ...(especialidad !== undefined && { especialidad }),
        ...(fecha_contratacion !== undefined && {
          fecha_contratacion: new Date(fecha_contratacion),
        }),
      },
      include: docenteInclude,
    });
  }
}
