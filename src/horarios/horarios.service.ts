import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateHorarioDto } from './dto/create-horario.dto.js';
import { UpdateHorarioDto } from './dto/update-horario.dto.js';
import { HorarioBloqueDto } from './dto/horario-bloque.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { DiaSemana } from '../generated/prisma/enums.js';

const horarioInclude = {
  grupo: {
    include: {
      materia: true,
    },
  },
} as const;

export function haySolapeHorario(
  inicioA: Date,
  finA: Date,
  inicioB: Date,
  finB: Date,
): boolean {
  return inicioA < finB && inicioB < finA;
}

@Injectable()
export class HorariosService {
  constructor(private readonly prisma: PrismaService) {}

  parseHora(hhmm: string): Date {
    return new Date(`1970-01-01T${hhmm}:00.000Z`);
  }

  private async validarCruces(
    params: {
      id_grupo?: number;
      id_docente: number;
      id_periodo: number;
      aula: string;
      dia_semana: DiaSemana;
      hora_inicio: Date;
      hora_fin: Date;
    },
    excludeId?: number,
  ) {
    const {
      id_grupo,
      id_docente,
      id_periodo,
      aula,
      dia_semana,
      hora_inicio,
      hora_fin,
    } = params;

    // 1. Cruce dentro del mismo grupo
    if (id_grupo !== undefined) {
      const cruceGrupo = await this.prisma.horario.findFirst({
        where: {
          id_grupo,
          dia_semana,
          ...(excludeId !== undefined && { id: { not: excludeId } }),
          hora_inicio: { lt: hora_fin },
          hora_fin: { gt: hora_inicio },
        },
      });
      if (cruceGrupo) {
        throw new ConflictException(
          `Existe un cruce de horario en el grupo ${id_grupo} el día ${dia_semana}`,
        );
      }
    }

    // 2. Cruce de docente en el mismo periodo
    const cruceDocente = await this.prisma.horario.findFirst({
      where: {
        dia_semana,
        ...(excludeId !== undefined && { id: { not: excludeId } }),
        hora_inicio: { lt: hora_fin },
        hora_fin: { gt: hora_inicio },
        grupo: {
          id_docente,
          id_periodo,
        },
      },
      include: { grupo: true },
    });
    if (cruceDocente) {
      throw new ConflictException(
        `El docente ya tiene clase el día ${dia_semana} en el grupo ${cruceDocente.grupo.codigo}`,
      );
    }

    // 3. Cruce de aula en el mismo periodo (case-insensitive)
    const aulaNormalizada = aula.trim().toUpperCase();
    const horariosAula = await this.prisma.horario.findMany({
      where: {
        dia_semana,
        ...(excludeId !== undefined && { id: { not: excludeId } }),
        hora_inicio: { lt: hora_fin },
        hora_fin: { gt: hora_inicio },
        grupo: {
          id_periodo,
        },
      },
      include: { grupo: true },
    });

    const cruceAula = horariosAula.find(
      (h) => h.grupo.aula.trim().toUpperCase() === aulaNormalizada,
    );
    if (cruceAula) {
      throw new ConflictException(
        `El aula ${aulaNormalizada} ya está ocupada el día ${dia_semana} por el grupo ${cruceAula.grupo.codigo}`,
      );
    }
  }

  async validarBloquesParaNuevoGrupo(
    id_docente: number,
    id_periodo: number,
    aula: string,
    bloques: HorarioBloqueDto[],
  ) {
    const parseados = bloques.map((b) => {
      const hora_inicio = this.parseHora(b.hora_inicio);
      const hora_fin = this.parseHora(b.hora_fin);
      if (hora_fin <= hora_inicio) {
        throw new BadRequestException(
          `hora_fin (${b.hora_fin}) debe ser posterior a hora_inicio (${b.hora_inicio})`,
        );
      }
      return { dia_semana: b.dia_semana, hora_inicio, hora_fin };
    });

    // Validar que los bloques del mismo grupo no se solapen entre sí
    for (let i = 0; i < parseados.length; i++) {
      for (let j = i + 1; j < parseados.length; j++) {
        if (
          parseados[i].dia_semana === parseados[j].dia_semana &&
          haySolapeHorario(
            parseados[i].hora_inicio,
            parseados[i].hora_fin,
            parseados[j].hora_inicio,
            parseados[j].hora_fin,
          )
        ) {
          throw new ConflictException(
            `Hay bloques de horario que se cruzan entre sí el día ${parseados[i].dia_semana}`,
          );
        }
      }
    }

    // Validar contra docente y aula en el periodo
    for (const bloque of parseados) {
      await this.validarCruces({
        id_docente,
        id_periodo,
        aula,
        ...bloque,
      });
    }

    return parseados;
  }

  async validarCambioGrupo(params: {
    id_docente: number;
    id_periodo: number;
    aula: string;
    horarios: {
      id: number;
      dia_semana: DiaSemana;
      hora_inicio: Date;
      hora_fin: Date;
    }[];
  }) {
    for (const h of params.horarios) {
      await this.validarCruces(
        {
          id_docente: params.id_docente,
          id_periodo: params.id_periodo,
          aula: params.aula,
          dia_semana: h.dia_semana,
          hora_inicio: h.hora_inicio,
          hora_fin: h.hora_fin,
        },
        h.id,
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

    await this.validarCruces({
      id_grupo,
      id_docente: grupo.id_docente,
      id_periodo: grupo.id_periodo,
      aula: grupo.aula,
      dia_semana,
      hora_inicio: horaInicioDate,
      hora_fin: horaFinDate,
    });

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

    const dia_semana = updateHorarioDto.dia_semana ?? actual.dia_semana;
    const horaInicioDate = updateHorarioDto.hora_inicio
      ? this.parseHora(updateHorarioDto.hora_inicio)
      : actual.hora_inicio;
    const horaFinDate = updateHorarioDto.hora_fin
      ? this.parseHora(updateHorarioDto.hora_fin)
      : actual.hora_fin;

    const grupo = await this.prisma.grupo.findUnique({
      where: { id: actual.id_grupo },
    });
    if (!grupo) {
      throw new NotFoundException(`El grupo con id ${actual.id_grupo} no existe`);
    }

    if (horaFinDate <= horaInicioDate) {
      throw new BadRequestException(
        'hora_fin debe ser posterior a hora_inicio',
      );
    }

    await this.validarCruces(
      {
        id_grupo: actual.id_grupo,
        id_docente: grupo.id_docente,
        id_periodo: grupo.id_periodo,
        aula: grupo.aula,
        dia_semana,
        hora_inicio: horaInicioDate,
        hora_fin: horaFinDate,
      },
      id,
    );

    return await this.prisma.horario.update({
      where: { id },
      data: {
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
