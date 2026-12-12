import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  UsuariosService,
  postulanteSelect,
} from '../usuarios/usuarios.service.js';
import { EstudiantesService } from '../estudiantes/estudiantes.service.js';
import { ObligacionesService } from '../obligaciones/obligaciones.service.js';
import { PeriodosService } from '../periodos/periodos.service.js';
import { PagosService } from '../pagos/pagos.service.js';
import { MatriculasService } from '../matriculas/matriculas.service.js';
import { CreatePostulanteDto } from './dto/create-postulante.dto.js';
import { DatosPagoDto } from '../pagos/dto/datos-pago.dto.js';
import {
  ConceptoObligacion,
  EstadoUsuario,
  EstadoValidacionPago,
  MetodoPago,
  Rol,
} from '../generated/prisma/enums.js';

type RegistrarPostulanteInput = CreatePostulanteDto & {
  metodo_pago: MetodoPago;
  currency?: string;
  datos_pago?: DatosPagoDto;
  referencia?: string;
};

@Injectable()
export class PostulantesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly usuariosService: UsuariosService,
    private readonly estudiantesService: EstudiantesService,
    private readonly obligacionesService: ObligacionesService,
    private readonly periodosService: PeriodosService,
    private readonly pagosService: PagosService,
    private readonly matriculasService: MatriculasService,
  ) { }

  async registrar(dto: RegistrarPostulanteInput) {
    const periodo = await this.periodosService.findActivo();

    const ahora = new Date();
    const inicioPeriodo = new Date(periodo.fecha_inicio);
    const fechaEmision = ahora > inicioPeriodo ? ahora : inicioPeriodo;
    const fechaVencimiento = new Date(fechaEmision);
    fechaVencimiento.setDate(fechaVencimiento.getDate() + 15);

    return await this.prisma.$transaction(
      async (tx) => {
        const usuario = await this.usuariosService.createPostulante(
          {
            email: dto.email,
            password: dto.password,
            nombre_completo: dto.nombre_completo,
          },
          tx,
        );

        await this.estudiantesService.createPostulante(
          {
            id: usuario.id,
            tutor: dto.tutor,
          },
          tx,
        );

        const obligacion = await this.obligacionesService.createPostulante(
          {
            id_estudiante: usuario.id,
            descripcion: `Matrícula ${periodo.nombre}`,
            monto: dto.monto,
            fecha_emision: fechaEmision,
            fecha_vencimiento: fechaVencimiento,
          },
          tx,
        );

        await this.pagosService.createPostulante(
          {
            id_obligacion: obligacion.id,
            id_estudiante: usuario.id,
            monto: dto.monto,
            metodo_pago: dto.metodo_pago,
            currency: dto.currency,
            datos_pago: dto.datos_pago,
            referencia: dto.referencia,
          },
          tx,
        );

        return await tx.usuario.findUnique({
          where: { id: usuario.id },
          select: postulanteSelect,
        });
      },
      { timeout: 15000 },
    );
  }

  findPendientes(filtros?: {
    metodo_pago?: MetodoPago;
    estado_validacion?: EstadoValidacionPago;
    search?: string;
  }) {
    return this.usuariosService.findPostulantesPendientes(filtros);
  }

  async validarPago(
    id: number,
    estadoValidacion: EstadoValidacionPago,
    idValidadoPor: number,
  ) {
    const pago = await this.prisma.pago.findFirst({
      where: {
        estado_validacion: EstadoValidacionPago.PENDIENTE,
        obligacion: {
          id_estudiante: id,
          concepto: ConceptoObligacion.MATRICULA,
          estudiante: {
            usuario: {
              rol: Rol.ESTUDIANTE,
              estado_operativo: EstadoUsuario.PENDIENTE,
              fecha_eliminacion: null,
            },
          },
        },
      },
      orderBy: { fecha_pago: 'desc' },
    });

    if (!pago) {
      throw new NotFoundException(
        `El postulante pendiente con id ${id} no tiene un pago de matrícula pendiente por validar`,
      );
    }

    return this.pagosService.validar(pago.id, estadoValidacion, idValidadoPor);
  }

  async aprobar(id: number, idAprobadoPor: number) {
    const aprobador = await this.usuariosService.findOne(idAprobadoPor);
    if (
      aprobador.rol !== Rol.RECEPCIONISTA &&
      aprobador.rol !== Rol.ADMINISTRADOR
    ) {
      throw new ForbiddenException(
        `El usuario con id ${idAprobadoPor} no tiene permiso para aprobar postulantes`,
      );
    }

    const periodo = await this.periodosService.findActivo();

    return await this.prisma.$transaction(async (tx) => {
      const postulante = await this.usuariosService.findPostulanteById(id, tx);

      if (postulante.estado_operativo !== EstadoUsuario.PENDIENTE) {
        throw new ConflictException(
          `El postulante con id ${id} no está en estado PENDIENTE`,
        );
      }

      const tienePagoVerificado = postulante.estudiante?.obligaciones.some(
        (o) =>
          o.concepto === ConceptoObligacion.MATRICULA &&
          o.pago?.estado_validacion === EstadoValidacionPago.APROBADO,
      );

      if (!tienePagoVerificado) {
        throw new ConflictException(
          'No se puede aprobar al postulante porque su pago de matrícula aún no está verificado',
        );
      }

      const matricula = await this.matriculasService.createPostulante(
        id,
        periodo.id,
        tx,
      );

      await this.estudiantesService.asignarCodigoMatricula(
        id,
        matricula.id,
        tx,
      );

      return await this.usuariosService.aprobarPostulante(
        id,
        idAprobadoPor,
        tx,
      );
    });
  }
}
