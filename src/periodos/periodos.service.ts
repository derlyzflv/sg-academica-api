import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreatePeriodoDto } from './dto/create-periodo.dto.js';
import { UpdatePeriodoDto } from './dto/update-periodo.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class PeriodosService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createPeriodoDto: CreatePeriodoDto) {
    const fechaInicio = new Date(createPeriodoDto.fecha_inicio);
    const fechaFin = new Date(createPeriodoDto.fecha_fin);

    if (fechaFin <= fechaInicio) {
      throw new BadRequestException(
        'fecha_fin debe ser posterior a fecha_inicio',
      );
    }

    return await this.prisma.periodo.create({
      data: {
        ...createPeriodoDto,
        fecha_inicio: fechaInicio,
        fecha_fin: fechaFin,
      },
    });
  }

  async findAll(estado?: boolean) {
    return await this.prisma.periodo.findMany({
      orderBy: { fecha_inicio: 'desc' },
      where: {
        ...(estado !== undefined && { estado }),
      },
    });
  }

  async findOne(id: number) {
    const periodo = await this.prisma.periodo.findUnique({
      where: { id },
    });
    if (!periodo) {
      throw new NotFoundException(`El periodo con id ${id} no existe`);
    }
    return periodo;
  }

  async findActivo() {
    const periodo = await this.prisma.periodo.findFirst({
      where: { estado: true },
      orderBy: { fecha_inicio: 'desc' },
    });
    if (!periodo) {
      throw new ConflictException('No hay ningún periodo académico activo');
    }
    return periodo;
  }

  async update(id: number, updatePeriodoDto: UpdatePeriodoDto) {
    const actual = await this.findOne(id);

    const fechaInicio = updatePeriodoDto.fecha_inicio
      ? new Date(updatePeriodoDto.fecha_inicio)
      : actual.fecha_inicio;
    const fechaFin = updatePeriodoDto.fecha_fin
      ? new Date(updatePeriodoDto.fecha_fin)
      : actual.fecha_fin;

    if (fechaFin <= fechaInicio) {
      throw new BadRequestException(
        'fecha_fin debe ser posterior a fecha_inicio',
      );
    }

    return await this.prisma.periodo.update({
      where: { id },
      data: {
        ...updatePeriodoDto,
        ...(updatePeriodoDto.fecha_inicio !== undefined && {
          fecha_inicio: fechaInicio,
        }),
        ...(updatePeriodoDto.fecha_fin !== undefined && {
          fecha_fin: fechaFin,
        }),
      },
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    return await this.prisma.periodo.update({
      where: { id },
      data: { estado: false },
    });
  }

  async restore(id: number) {
    await this.findOne(id);
    return await this.prisma.periodo.update({
      where: { id },
      data: { estado: true },
    });
  }
}
