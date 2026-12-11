import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateEntregaDto } from './dto/create-entrega.dto.js';
import { CalificarEntregaDto } from './dto/calificar-entrega.dto.js';
import { EstadoInscripcion, EstadoUsuario } from '../generated/prisma/enums.js';

@Injectable()
export class EntregasService {
  constructor(private readonly prisma: PrismaService) {}

  async create(idTarea: number, dto: CreateEntregaDto, idEstudiante: number) {
    const tarea = await this.prisma.tarea.findUnique({
      where: { id: idTarea },
    });
    if (!tarea) {
      throw new NotFoundException(`La tarea con id ${idTarea} no existe`);
    }

    const inscripcion = await this.prisma.inscripcion.findFirst({
      where: {
        id_grupo: tarea.id_grupo,
        estado: EstadoInscripcion.ACTIVA,
        matricula: { id_estudiante: idEstudiante },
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

    if (new Date() > tarea.fecha_limite) {
      throw new BadRequestException('La fecha límite de entrega ya venció');
    }

    const tieneTexto = Boolean(dto.contenido_texto?.trim());
    const tieneArchivo = Boolean(dto.archivo_url?.trim());
    if (!tieneTexto && !tieneArchivo) {
      throw new BadRequestException(
        'Debes enviar contenido_texto o archivo_url (al menos uno)',
      );
    }

    const entregaPrevia = await this.prisma.entrega.findUnique({
      where: {
        id_tarea_id_estudiante: {
          id_tarea: idTarea,
          id_estudiante: idEstudiante,
        },
      },
    });
    if (entregaPrevia) {
      throw new ConflictException('Ya registraste una entrega para esta tarea');
    }

    return await this.prisma.entrega.create({
      data: {
        id_tarea: idTarea,
        id_estudiante: idEstudiante,
        ...(tieneTexto && { contenido_texto: dto.contenido_texto!.trim() }),
        ...(tieneArchivo && { archivo_url: dto.archivo_url!.trim() }),
      },
    });
  }

  async findMiEntrega(idTarea: number, idEstudiante: number) {
    const tarea = await this.prisma.tarea.findUnique({
      where: { id: idTarea },
    });
    if (!tarea) {
      throw new NotFoundException(`La tarea con id ${idTarea} no existe`);
    }

    const entrega = await this.prisma.entrega.findUnique({
      where: {
        id_tarea_id_estudiante: {
          id_tarea: idTarea,
          id_estudiante: idEstudiante,
        },
      },
      include: {
        tarea: true,
      },
    });
    if (!entrega) {
      throw new NotFoundException('No tienes una entrega registrada para esta tarea');
    }
    return entrega;
  }

  async findByTarea(idTarea: number, idDocente: number) {
    const tarea = await this.prisma.tarea.findUnique({
      where: { id: idTarea },
      include: { grupo: true },
    });
    if (!tarea) {
      throw new NotFoundException(`La tarea con id ${idTarea} no existe`);
    }
    if (tarea.grupo.id_docente !== idDocente) {
      throw new ForbiddenException('No eres el docente encargado de este grupo');
    }

    return await this.prisma.entrega.findMany({
      where: { id_tarea: idTarea },
      orderBy: { fecha_entrega: 'asc' },
      include: {
        estudiante: {
          include: {
            usuario: {
              omit: { password: true, fecha_eliminacion: true },
            },
          },
        },
      },
    });
  }

  async calificar(id: number, dto: CalificarEntregaDto, idDocente: number) {
    const entrega = await this.prisma.entrega.findUnique({
      where: { id },
      include: {
        tarea: { include: { grupo: true } },
      },
    });
    if (!entrega) {
      throw new NotFoundException(`La entrega con id ${id} no existe`);
    }
    if (entrega.tarea.grupo.id_docente !== idDocente) {
      throw new ForbiddenException('No eres el docente encargado de este grupo');
    }

    return await this.prisma.entrega.update({
      where: { id },
      data: {
        calificacion: dto.calificacion,
        ...(dto.comentario_docente !== undefined && {
          comentario_docente: dto.comentario_docente,
        }),
        fecha_calificacion: new Date(),
      },
    });
  }
}
