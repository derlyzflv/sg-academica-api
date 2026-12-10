import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EstadoInscripcion, Rol } from '../generated/prisma/enums.js';
import { CreateGrupoDto } from './dto/create-grupo.dto.js';
import { UpdateGrupoDto } from './dto/update-grupo.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';
import { MateriasService } from '../materias/materias.service.js';
import { PeriodosService } from '../periodos/periodos.service.js';
import { DocentesService } from '../docentes/docentes.service.js';
import { HorariosService } from '../horarios/horarios.service.js';

const grupoInclude = {
  materia: true,
  periodo: true,
  docente: {
    include: {
      usuario: {
        omit: { password: true, fecha_eliminacion: true },
      },
    },
  },
  horarios: {
    orderBy: [{ dia_semana: 'asc' }, { hora_inicio: 'asc' }],
  },
  _count: {
    select: { inscripciones: true },
  },
} satisfies Prisma.GrupoInclude;

@Injectable()
export class GruposService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly materiasService: MateriasService,
    private readonly periodosService: PeriodosService,
    private readonly docentesService: DocentesService,
    private readonly horariosService: HorariosService,
  ) {}

  async create(createGrupoDto: CreateGrupoDto) {
    const {
      id_materia,
      id_periodo,
      id_docente,
      codigo,
      aula,
      cupo_maximo,
      horarios,
    } = createGrupoDto;

    await this.materiasService.findOne(id_materia);
    await this.periodosService.findOne(id_periodo);
    await this.docentesService.findOne(id_docente);

    const aulaNormalizada = aula.trim().toUpperCase();

    const horariosParseados =
      horarios && horarios.length > 0
        ? await this.horariosService.validarBloquesParaNuevoGrupo(
            id_docente,
            id_periodo,
            aulaNormalizada,
            horarios,
          )
        : [];

    return await this.prisma.grupo.create({
      data: {
        id_materia,
        id_periodo,
        id_docente,
        codigo: codigo.trim().toUpperCase(),
        aula: aulaNormalizada,
        cupo_maximo,
        ...(horariosParseados.length > 0 && {
          horarios: {
            create: horariosParseados,
          },
        }),
      },
      include: grupoInclude,
    });
  }

  async findAll(filtros?: {
    id_periodo?: number;
    id_materia?: number;
    id_docente?: number;
  }) {
    const { id_periodo, id_materia, id_docente } = filtros ?? {};
    return await this.prisma.grupo.findMany({
      orderBy: { id: 'asc' },
      where: {
        ...(id_periodo !== undefined && { id_periodo }),
        ...(id_materia !== undefined && { id_materia }),
        ...(id_docente !== undefined && { id_docente }),
      },
      include: grupoInclude,
    });
  }

  async findMisGrupos(
    user: { id: number; rol: Rol },
    id_periodo?: number,
  ) {
    return await this.prisma.grupo.findMany({
      orderBy: { id: 'asc' },
      where: {
        ...(id_periodo !== undefined && { id_periodo }),
        ...(user.rol === Rol.DOCENTE
          ? { id_docente: user.id }
          : {
              inscripciones: {
                some: {
                  estado: EstadoInscripcion.ACTIVA,
                  matricula: { id_estudiante: user.id },
                },
              },
            }),
      },
      include: grupoInclude,
    });
  }

  async findDisponibles(filtros?: {
    id_periodo?: number;
    id_materia?: number;
  }) {
    const grupos = await this.prisma.grupo.findMany({
      orderBy: { id: 'asc' },
      where: {
        periodo: { estado: true },
        ...(filtros?.id_periodo !== undefined && {
          id_periodo: filtros.id_periodo,
        }),
        ...(filtros?.id_materia !== undefined && {
          id_materia: filtros.id_materia,
        }),
      },
      include: {
        ...grupoInclude,
        _count: {
          select: {
            inscripciones: {
              where: { estado: EstadoInscripcion.ACTIVA },
            },
          },
        },
      },
    });

    return grupos
      .map((g) => ({
        ...g,
        cupos_disponibles: g.cupo_maximo - g._count.inscripciones,
      }))
      .filter((g) => g.cupos_disponibles > 0);
  }

  async findEstudiantes(id_grupo: number, user: { id: number; rol: Rol }) {
    const grupo = await this.findOne(id_grupo);

    if (user.rol === Rol.DOCENTE && grupo.id_docente !== user.id) {
      throw new ForbiddenException(
        'No tienes permiso para ver los estudiantes de este grupo',
      );
    }

    const inscripciones = await this.prisma.inscripcion.findMany({
      where: {
        id_grupo,
        estado: EstadoInscripcion.ACTIVA,
      },
      orderBy: { id: 'asc' },
      include: {
        matricula: {
          include: {
            estudiante: {
              include: {
                usuario: {
                  omit: { password: true, fecha_eliminacion: true },
                },
              },
            },
          },
        },
      },
    });

    return inscripciones.map((i) => ({
      id_inscripcion: i.id,
      fecha_inscripcion: i.fecha_inscripcion,
      ...i.matricula.estudiante,
    }));
  }

  async findOne(id: number) {
    const grupo = await this.prisma.grupo.findUnique({
      where: { id },
      include: grupoInclude,
    });
    if (!grupo) {
      throw new NotFoundException(`El grupo con id ${id} no existe`);
    }
    return grupo;
  }

  async update(id: number, updateGrupoDto: UpdateGrupoDto) {
    await this.findOne(id);

    if (updateGrupoDto.id_materia !== undefined) {
      await this.materiasService.findOne(updateGrupoDto.id_materia);
    }
    if (updateGrupoDto.id_periodo !== undefined) {
      await this.periodosService.findOne(updateGrupoDto.id_periodo);
    }
    if (updateGrupoDto.id_docente !== undefined) {
      await this.docentesService.findOne(updateGrupoDto.id_docente);
    }

    return await this.prisma.grupo.update({
      where: { id },
      data: {
        ...updateGrupoDto,
        ...(updateGrupoDto.codigo !== undefined && {
          codigo: updateGrupoDto.codigo.trim().toUpperCase(),
        }),
        ...(updateGrupoDto.aula !== undefined && {
          aula: updateGrupoDto.aula.trim().toUpperCase(),
        }),
      },
      include: grupoInclude,
    });
  }

  async remove(id: number) {
    const grupo = await this.findOne(id);
    if (grupo._count.inscripciones > 0) {
      throw new ConflictException(
        `No se puede eliminar el grupo ${id} porque tiene inscripciones asociadas`,
      );
    }
    return await this.prisma.grupo.delete({
      where: { id },
      include: grupoInclude,
    });
  }
}
