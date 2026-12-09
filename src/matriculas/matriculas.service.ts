import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateMatriculaDto } from './dto/create-matricula.dto.js';
import { UpdateMatriculaDto } from './dto/update-matricula.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';
import { EstudiantesService } from '../estudiantes/estudiantes.service.js';
import { PeriodosService } from '../periodos/periodos.service.js';
import { EstadoUsuario } from '../generated/prisma/enums.js';

const matriculaInclude = {
  estudiante: {
    include: {
      usuario: {
        omit: { password: true, fecha_eliminacion: true },
      },
    },
  },
  periodo: true,
} as const;

@Injectable()
export class MatriculasService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly estudiantesService: EstudiantesService,
    private readonly periodosService: PeriodosService,
  ) { }

  async createPostulante(
    id_estudiante: number,
    id_periodo: number,
    tx: Prisma.TransactionClient = this.prisma,
  ) {
    return await tx.matricula.create({
      data: {
        id_estudiante,
        id_periodo,
        estado: true,
      },
    });
  }

  async create(createMatriculaDto: CreateMatriculaDto) {
    const { id_estudiante, id_periodo } = createMatriculaDto;

    const estudiante = await this.estudiantesService.findOne(id_estudiante);
    if (estudiante.usuario.estado_operativo == EstadoUsuario.SUSPENDIDO_MORA) {
      throw new ConflictException(
        `El estudiante ${id_estudiante} no puede matricularse porque está suspendido por mora`,
      );
    }

    const periodo = await this.periodosService.findOne(id_periodo);
    if (!periodo.estado) {
      throw new ConflictException(
        `El periodo con id ${id_periodo} no está activo`,
      );
    }

    const existe = await this.prisma.matricula.findUnique({
      where: {
        id_estudiante_id_periodo: { id_estudiante, id_periodo },
      },
    });
    if (existe) {
      throw new ConflictException(
        `El estudiante ${id_estudiante} ya está matriculado en el periodo ${id_periodo}`,
      );
    }

    return await this.prisma.matricula.create({
      data: {
        id_estudiante,
        id_periodo,
      },
      include: matriculaInclude,
    });
  }

  async findAll(id_periodo?: number, id_estudiante?: number) {
    return await this.prisma.matricula.findMany({
      orderBy: { id: 'desc' },
      where: {
        ...(id_periodo !== undefined && { id_periodo }),
        ...(id_estudiante !== undefined && { id_estudiante }),
      },
      include: matriculaInclude,
    });
  }

  async findOne(id: number) {
    const matricula = await this.prisma.matricula.findUnique({
      where: { id },
      include: matriculaInclude,
    });
    if (!matricula) {
      throw new NotFoundException(`La matrícula con id ${id} no existe`);
    }
    return matricula;
  }
  /*
  async update(id: number, updateMatriculaDto: UpdateMatriculaDto) {
    const actual = await this.findOne(id);
    const id_estudiante =
      updateMatriculaDto.id_estudiante ?? actual.id_estudiante;
    const id_periodo = updateMatriculaDto.id_periodo ?? actual.id_periodo;

    if (updateMatriculaDto.id_estudiante !== undefined) {
      await this.estudiantesService.findOne(updateMatriculaDto.id_estudiante);
    }
    if (updateMatriculaDto.id_periodo !== undefined) {
      await this.periodosService.findOne(updateMatriculaDto.id_periodo);
    }

    if (
      updateMatriculaDto.id_estudiante !== undefined ||
      updateMatriculaDto.id_periodo !== undefined
    ) {
      const existe = await this.prisma.matricula.findUnique({
        where: {
          id_estudiante_id_periodo: { id_estudiante, id_periodo },
        },
      });
      if (existe && existe.id !== id) {
        throw new ConflictException(
          `El estudiante ${id_estudiante} ya está matriculado en el periodo ${id_periodo}`,
        );
      }
    }

    return await this.prisma.matricula.update({
      where: { id },
      data: updateMatriculaDto,
      include: matriculaInclude,
    });
  }
  */
  async remove(id: number) {
    await this.findOne(id);
    return await this.prisma.matricula.update({
      where: { id },
      data: { estado: false },
      include: matriculaInclude,
    });
  }

  async restore(id: number) {
    await this.findOne(id);
    return await this.prisma.matricula.update({
      where: { id },
      data: { estado: true },
      include: matriculaInclude,
    });
  }
}
