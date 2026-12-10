import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateTareaDto } from './dto/create-tarea.dto.js';
import { UpdateTareaDto } from './dto/update-tarea.dto.js';
import { EstadoInscripcion, EstadoUsuario, Rol } from '../generated/prisma/enums.js';

@Injectable()
export class TareasService {
  constructor(private readonly prisma: PrismaService) {}

  async create(idGrupo: number, dto: CreateTareaDto, idDocente: number) {
    const grupo = await this.prisma.grupo.findUnique({
      where: { id: idGrupo },
    });
    if (!grupo) {
      throw new NotFoundException(`El grupo con id ${idGrupo} no existe`);
    }
    if (grupo.id_docente !== idDocente) {
      throw new ForbiddenException('No eres el docente encargado de este grupo');
    }

    const fechaLimite = new Date(dto.fecha_limite);
    if (fechaLimite <= new Date()) {
      throw new BadRequestException('fecha_limite debe ser posterior a la fecha actual');
    }

    return await this.prisma.tarea.create({
      data: {
        id_grupo: idGrupo,
        titulo: dto.titulo,
        instrucciones: dto.instrucciones,
        fecha_limite: fechaLimite,
      },
    });
  }

  async findByGrupo(idGrupo: number, user: { id: number; rol: Rol }) {
    const grupo = await this.prisma.grupo.findUnique({
      where: { id: idGrupo },
    });
    if (!grupo) {
      throw new NotFoundException(`El grupo con id ${idGrupo} no existe`);
    }

    if (user.rol === Rol.DOCENTE) {
      if (grupo.id_docente !== user.id) {
        throw new ForbiddenException('No eres el docente encargado de este grupo');
      }
    } else if (user.rol === Rol.ESTUDIANTE) {
      const inscripcion = await this.prisma.inscripcion.findFirst({
        where: {
          id_grupo: idGrupo,
          estado: EstadoInscripcion.ACTIVA,
          matricula: { id_estudiante: user.id },
        },
        include: {
          matricula: {
            include: {
              estudiante: { include: { usuario: true } },
            },
          },
        },
      });
      if (!inscripcion) {
        throw new ForbiddenException('No estás inscrito en este grupo');
      }
      if (inscripcion.matricula.estudiante.usuario.estado_operativo !== EstadoUsuario.ACTIVO) {
        throw new ForbiddenException('Acceso suspendido por mora o estado inactivo');
      }
    }

    return await this.prisma.tarea.findMany({
      where: { id_grupo: idGrupo },
      orderBy: { fecha_limite: 'asc' },
    });
  }

  async update(id: number, dto: UpdateTareaDto, idDocente: number) {
    const tarea = await this.prisma.tarea.findUnique({
      where: { id },
      include: { grupo: true },
    });
    if (!tarea) {
      throw new NotFoundException(`La tarea con id ${id} no existe`);
    }
    if (tarea.grupo.id_docente !== idDocente) {
      throw new ForbiddenException('No eres el docente encargado de este grupo');
    }

    const fechaLimite = dto.fecha_limite ? new Date(dto.fecha_limite) : undefined;
    if (fechaLimite && fechaLimite <= new Date()) {
      throw new BadRequestException('fecha_limite debe ser posterior a la fecha actual');
    }

    return await this.prisma.tarea.update({
      where: { id },
      data: {
        ...(dto.titulo !== undefined && { titulo: dto.titulo }),
        ...(dto.instrucciones !== undefined && { instrucciones: dto.instrucciones }),
        ...(fechaLimite !== undefined && { fecha_limite: fechaLimite }),
      },
    });
  }
}
