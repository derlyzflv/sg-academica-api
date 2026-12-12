import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateMateriaDto } from './dto/create-materia.dto.js';
import { UpdateMateriaDto } from './dto/update-materia.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class MateriasService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createMateriaDto: CreateMateriaDto) {
    return await this.prisma.materia.create({
      data: createMateriaDto,
    });
  }

  async findAll(search?: string) {
    return await this.prisma.materia.findMany({
      orderBy: { id: 'asc' },
      where: {
        ...(search && {
          nombre: { contains: search, mode: 'insensitive' },
        }),
      },
    });
  }

  async findOne(id: number) {
    const materia = await this.prisma.materia.findUnique({
      where: { id },
    });
    if (!materia) {
      throw new NotFoundException(`La materia con id ${id} no existe`);
    }
    return materia;
  }

  async update(id: number, updateMateriaDto: UpdateMateriaDto) {
    await this.findOne(id);
    return await this.prisma.materia.update({
      where: { id },
      data: updateMateriaDto,
    });
  }
}
