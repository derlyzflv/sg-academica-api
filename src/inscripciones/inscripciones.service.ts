import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateInscripcioneDto } from './dto/create-inscripcione.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';
import {
  ConceptoObligacion,
  EstadoInscripcion,
  EstadoObligacion,
  EstadoUsuario,
  Rol,
} from '../generated/prisma/enums.js';
import { haySolapeHorario } from '../horarios/horarios.service.js';

const inscripcionInclude = {
  matricula: {
    include: {
      periodo: true,
      estudiante: {
        include: {
          usuario: {
            omit: { password: true, fecha_eliminacion: true },
          },
        },
      },
    },
  },
  grupo: {
    include: {
      materia: true,
      periodo: true,
      horarios: {
        orderBy: [{ dia_semana: 'asc' }, { hora_inicio: 'asc' }],
      },
    },
  },
  obligaciones: true,
} satisfies Prisma.InscripcionInclude;

@Injectable()
export class InscripcionesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    dto: CreateInscripcioneDto,
    user: { id: number; rol: Rol },
  ) {
    const id_estudiante =
      user.rol === Rol.ESTUDIANTE ? user.id : dto.id_estudiante;

    if (!id_estudiante) {
      throw new BadRequestException(
        'id_estudiante es obligatorio cuando inscribe un recepcionista o administrador',
      );
    }

    // Regla 1: Verificar que el grupo y el estudiante existen
    const grupo = await this.prisma.grupo.findUnique({
      where: { id: dto.id_grupo },
      include: {
        materia: true,
        periodo: true,
        horarios: true,
      },
    });
    if (!grupo) {
      throw new NotFoundException(`El grupo con id ${dto.id_grupo} no existe`);
    }

    const estudiante = await this.prisma.estudiante.findUnique({
      where: { id: id_estudiante },
      include: { usuario: true },
    });
    if (!estudiante) {
      throw new NotFoundException(
        `El estudiante con id ${id_estudiante} no existe`,
      );
    }

    // Regla 2: El estudiante debe estar ACTIVO
    if (
      estudiante.usuario.fecha_eliminacion ||
      estudiante.usuario.estado_operativo !== EstadoUsuario.ACTIVO
    ) {
      throw new ForbiddenException(
        `El estudiante está en estado ${estudiante.usuario.estado_operativo} y no puede inscribirse`,
      );
    }

    // Regla 3: El periodo del grupo debe estar activo
    if (!grupo.periodo.estado) {
      throw new BadRequestException(
        `El periodo ${grupo.periodo.nombre} no está activo`,
      );
    }

    // Reglas 4 a 8 dentro de transacción con bloqueo de fila del grupo (FOR UPDATE)
    return await this.prisma.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT id FROM grupos WHERE id = ${grupo.id} FOR UPDATE`;

      // Matrícula automática en el periodo del grupo
      let matricula = await tx.matricula.findUnique({
        where: {
          id_estudiante_id_periodo: {
            id_estudiante,
            id_periodo: grupo.id_periodo,
          },
        },
      });
      if (!matricula) {
        matricula = await tx.matricula.create({
          data: {
            id_estudiante,
            id_periodo: grupo.id_periodo,
            estado: true,
          },
        });
      }

      // Inscripciones ACTIVA actuales del estudiante en ese periodo
      const actuales = await tx.inscripcion.findMany({
        where: {
          estado: EstadoInscripcion.ACTIVA,
          matricula: {
            id_estudiante,
            id_periodo: grupo.id_periodo,
          },
        },
        include: {
          grupo: {
            include: {
              materia: true,
              horarios: true,
            },
          },
        },
      });

      // Regla 4: Materia repetida
      const materiaRepetida = actuales.find(
        (i) => i.grupo.id_materia === grupo.id_materia,
      );
      if (materiaRepetida) {
        throw new ConflictException(
          `Materia repetida: ya estás inscrito en ${grupo.materia.nombre} (grupo ${materiaRepetida.grupo.codigo}) en este periodo`,
        );
      }

      // Regla 5: Límite de créditos
      const creditosActuales = actuales.reduce(
        (sum, i) => sum + i.grupo.materia.creditos,
        0,
      );
      const limiteCreditos = grupo.periodo.limite_creditos;
      if (creditosActuales + grupo.materia.creditos > limiteCreditos) {
        throw new BadRequestException(
          `Supera el límite de créditos (${creditosActuales}/${limiteCreditos} + ${grupo.materia.creditos})`,
        );
      }

      // Regla 6: Cupo máximo del grupo
      const inscritosActivos = await tx.inscripcion.count({
        where: {
          id_grupo: grupo.id,
          estado: EstadoInscripcion.ACTIVA,
        },
      });
      if (inscritosActivos >= grupo.cupo_maximo) {
        throw new ConflictException(
          `Cupo lleno: el grupo ${grupo.codigo} alcanzó su cupo máximo (${inscritosActivos}/${grupo.cupo_maximo})`,
        );
      }

      // Regla 7: Traslape de horarios
      for (const insc of actuales) {
        for (const hActual of insc.grupo.horarios) {
          for (const hNuevo of grupo.horarios) {
            if (
              hNuevo.dia_semana === hActual.dia_semana &&
              haySolapeHorario(
                hNuevo.hora_inicio,
                hNuevo.hora_fin,
                hActual.hora_inicio,
                hActual.hora_fin,
              )
            ) {
              throw new ConflictException(
                `Traslape de horario el día ${hNuevo.dia_semana} con el grupo ${insc.grupo.codigo} (${insc.grupo.materia.nombre})`,
              );
            }
          }
        }
      }

      // Regla 8: Crear inscripción ACTIVA y generar obligaciones (inscripción + mensualidades del periodo)
      const inscripcion = await tx.inscripcion.create({
        data: {
          id_matricula: matricula.id,
          id_grupo: grupo.id,
          estado: EstadoInscripcion.ACTIVA,
        },
      });

      const hoy = new Date();
      const vencimientoInscripcion = new Date(hoy);
      vencimientoInscripcion.setDate(vencimientoInscripcion.getDate() + 15);

      const obligacionesData: Prisma.ObligacionCreateManyInput[] = [
        {
          id_estudiante,
          id_inscripcion: inscripcion.id,
          concepto: ConceptoObligacion.INSCRIPCION,
          descripcion: `Inscripción ${grupo.materia.nombre} (${grupo.codigo})`,
          monto: grupo.materia.costo_inscripcion,
          fecha_emision: hoy,
          fecha_vencimiento: vencimientoInscripcion,
          estado: EstadoObligacion.PENDIENTE,
        },
      ];

      const fechaInicio = new Date(grupo.periodo.fecha_inicio);
      const fechaFin = new Date(grupo.periodo.fecha_fin);

      let year = fechaInicio.getUTCFullYear();
      let month = fechaInicio.getUTCMonth();
      const endYear = fechaFin.getUTCFullYear();
      const endMonth = fechaFin.getUTCMonth();

      let cuota = 1;
      while (year < endYear || (year === endYear && month <= endMonth)) {
        const fechaEmision = new Date(Date.UTC(year, month, 1));
        const fechaVencimiento = new Date(Date.UTC(year, month + 1, 0));

        const mesLabel = `${year}-${String(month + 1).padStart(2, '0')}`;
        obligacionesData.push({
          id_estudiante,
          id_inscripcion: inscripcion.id,
          concepto: ConceptoObligacion.MENSUALIDAD,
          descripcion: `Mensualidad ${cuota} (${mesLabel}) - ${grupo.materia.nombre} (${grupo.codigo})`,
          monto: grupo.materia.costo_mensualidad,
          fecha_emision: fechaEmision,
          fecha_vencimiento: fechaVencimiento,
          estado: EstadoObligacion.PENDIENTE,
        });

        cuota++;
        month++;
        if (month > 11) {
          month = 0;
          year++;
        }
      }

      await tx.obligacion.createMany({ data: obligacionesData });

      return await tx.inscripcion.findUnique({
        where: { id: inscripcion.id },
        include: inscripcionInclude,
      });
    });
  }

  async findAll(
    user: { id: number; rol: Rol },
    filtros?: {
      id_estudiante?: number;
      id_grupo?: number;
      id_periodo?: number;
      estado?: EstadoInscripcion;
    },
  ) {
    const id_estudiante =
      user.rol === Rol.ESTUDIANTE ? user.id : filtros?.id_estudiante;

    return await this.prisma.inscripcion.findMany({
      orderBy: { id: 'desc' },
      where: {
        ...(filtros?.id_grupo !== undefined && { id_grupo: filtros.id_grupo }),
        ...(filtros?.estado !== undefined && { estado: filtros.estado }),
        ...((id_estudiante !== undefined ||
          filtros?.id_periodo !== undefined) && {
          matricula: {
            ...(id_estudiante !== undefined && { id_estudiante }),
            ...(filtros?.id_periodo !== undefined && {
              id_periodo: filtros.id_periodo,
            }),
          },
        }),
      },
      include: inscripcionInclude,
    });
  }

  async findOne(id: number) {
    const inscripcion = await this.prisma.inscripcion.findUnique({
      where: { id },
      include: inscripcionInclude,
    });
    if (!inscripcion) {
      throw new NotFoundException(`La inscripción con id ${id} no existe`);
    }
    return inscripcion;
  }

  async anular(id: number) {
    const inscripcion = await this.findOne(id);
    if (inscripcion.estado !== EstadoInscripcion.ACTIVA) {
      throw new ConflictException(
        `La inscripción con id ${id} ya está en estado ${inscripcion.estado}`,
      );
    }

    return await this.prisma.$transaction(async (tx) => {
      await tx.obligacion.updateMany({
        where: {
          id_inscripcion: id,
          estado: EstadoObligacion.PENDIENTE,
        },
        data: { estado: EstadoObligacion.ANULADO },
      });

      return await tx.inscripcion.update({
        where: { id },
        data: { estado: EstadoInscripcion.ANULADA },
        include: inscripcionInclude,
      });
    });
  }
}
