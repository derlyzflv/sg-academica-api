import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateHorarioDto } from './dto/create-horario.dto.js';
import { UpdateHorarioDto } from './dto/update-horario.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { DiaSemana } from '../generated/prisma/enums.js';

const horarioInclude = {
  grupo: {
    include: {
      materia: true,
    },
  },
} as const;

@Injectable()
export class HorariosService {
  constructor(private readonly prisma: PrismaService) {}

  private parseHora(hhmm: string): Date {
    return new Date(`1970-01-01T${hhmm}:00.000Z`);
  }

  private async validarCruce(
    id_grupo: number,
    dia_semana: DiaSemana,
    hora_inicio: Date,
    hora_fin: Date,
    excludeId?: number,
  ) {
    const cruce = await this.prisma.horario.findFirst({
      where: {
        id_grupo,
        dia_semana,
        ...(excludeId !== undefined && { id: { not: excludeId } }),
        hora_inicio: { lt: hora_fin },
        hora_fin: { gt: hora_inicio },
      },
    });

    if (cruce) {
      throw new ConflictException(
        `Existe un cruce de horario en el grupo ${id_grupo} el día ${dia_semana}`,
      );
    }
  }

  async create(createHorarioDto: CreateHorarioDto) {
    const { id_grupo, dia_semana, hora_inicio, hora_fin } = createHorarioDto;

    const grupo = await this.prisma.grupo.findUnique({
      where: { id: id_grupo },
    });
    if (!grupo) {
      throw new NotFoundException(`El grupo con id ${id_grupo} no existe`);
    }

    const horaInicioDate = this.parseHora(hora_inicio);
    const horaFinDate = this.parseHora(hora_fin);

    if (horaFinDate <= horaInicioDate) {
      throw new BadRequestException(
        'hora_fin debe ser posterior a hora_inicio',
      );
    }

    await this.validarCruce(id_grupo, dia_semana, horaInicioDate, horaFinDate);

    return await this.prisma.horario.create({
      data: {
        id_grupo,
        dia_semana,
        hora_inicio: horaInicioDate,
        hora_fin: horaFinDate,
      },
      include: horarioInclude,
    });
  }

  async findAll(id_grupo?: number, dia_semana?: DiaSemana) {
    return await this.prisma.horario.findMany({
      orderBy: [{ dia_semana: 'asc' }, { hora_inicio: 'asc' }],
      where: {
        ...(id_grupo !== undefined && { id_grupo }),
        ...(dia_semana !== undefined && { dia_semana }),
      },
      include: horarioInclude,
    });
  }

  async findOne(id: number) {
    const horario = await this.prisma.horario.findUnique({
      where: { id },
      include: horarioInclude,
    });
    if (!horario) {
      throw new NotFoundException(`El horario con id ${id} no existe`);
    }
    return horario;
  }

  async update(id: number, updateHorarioDto: UpdateHorarioDto) {
    const actual = await this.findOne(id);

    const id_grupo = updateHorarioDto.id_grupo ?? actual.id_grupo;
    const dia_semana = updateHorarioDto.dia_semana ?? actual.dia_semana;
    const horaInicioDate = updateHorarioDto.hora_inicio
      ? this.parseHora(updateHorarioDto.hora_inicio)
      : actual.hora_inicio;
    const horaFinDate = updateHorarioDto.hora_fin
      ? this.parseHora(updateHorarioDto.hora_fin)
      : actual.hora_fin;

    if (updateHorarioDto.id_grupo !== undefined) {
      const grupo = await this.prisma.grupo.findUnique({
        where: { id: id_grupo },
      });
      if (!grupo) {
        throw new NotFoundException(`El grupo con id ${id_grupo} no existe`);
      }
    }

    if (horaFinDate <= horaInicioDate) {
      throw new BadRequestException(
        'hora_fin debe ser posterior a hora_inicio',
      );
    }

    await this.validarCruce(
      id_grupo,
      dia_semana,
      horaInicioDate,
      horaFinDate,
      id,
    );

    return await this.prisma.horario.update({
      where: { id },
      data: {
        id_grupo,
        dia_semana,
        hora_inicio: horaInicioDate,
        hora_fin: horaFinDate,
      },
      include: horarioInclude,
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    return await this.prisma.horario.delete({
      where: { id },
      include: horarioInclude,
    });
  }
}
