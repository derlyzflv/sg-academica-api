import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreatePagoDto } from './dto/create-pago.dto.js';
import { PagarPasarelaDto } from './dto/pagar-pasarela.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';
import { ObligacionesService } from '../obligaciones/obligaciones.service.js';
import { UsuariosService } from '../usuarios/usuarios.service.js';
import { EstudiantesService } from '../estudiantes/estudiantes.service.js';
import { MockpayService } from './gateways/mockpay/mockpay.service.js';
import { DatosPagoDto } from './dto/datos-pago.dto.js';
import {
  ConceptoObligacion,
  EstadoObligacion,
  EstadoValidacionPago,
  MetodoPago,
  Rol,
} from '../generated/prisma/enums.js';


const pagoInclude = {
  obligacion: {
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
  validado_por: {
    omit: { password: true, fecha_eliminacion: true },
  },
} as const;

@Injectable()
export class PagosService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly obligacionesService: ObligacionesService,
    private readonly usuariosService: UsuariosService,
    private readonly estudiantesService: EstudiantesService,
    private readonly mockpayService: MockpayService,
  ) { }

  async createPostulante(
    data: {
      id_obligacion: number;
      id_estudiante: number;
      monto: number;
      metodo_pago: MetodoPago;
      currency?: string;
      datos_pago?: DatosPagoDto;
      referencia?: string;
    },
    tx: Prisma.TransactionClient = this.prisma,
  ) {
    const esPasarela = data.metodo_pago === MetodoPago.PASARELA;
    let referencia = data.referencia;

    if (esPasarela) {
      const resultado = await this.mockpayService.cobrar(
        data.monto,
        data.currency ?? 'USD',
        data.datos_pago!,
        {
          id_obligacion: data.id_obligacion,
          id_estudiante: data.id_estudiante,
        },
      );
      referencia = resultado.id_transaccion;
    }

    const pago = await tx.pago.create({
      data: {
        id_obligacion: data.id_obligacion,
        monto: data.monto,
        metodo_pago: data.metodo_pago,
        estado_validacion: esPasarela
          ? EstadoValidacionPago.APROBADO
          : EstadoValidacionPago.PENDIENTE,
        ...(esPasarela && { fecha_validacion: new Date() }),
        ...(referencia !== undefined && { referencia }),
      },
    });

    if (esPasarela) {
      await tx.obligacion.update({
        where: { id: data.id_obligacion },
        data: { estado: EstadoObligacion.PAGADO },
      });
    }

    return pago;
  }

  private validarObligacionPagable(obligacion: {
    id: number;
    estado: EstadoObligacion;
    pago: unknown;
  }) {
    if (obligacion.estado === EstadoObligacion.ANULADO) {
      throw new ConflictException(
        `La obligación ${obligacion.id} está anulada`,
      );
    }
    if (obligacion.estado === EstadoObligacion.PAGADO || obligacion.pago) {
      throw new ConflictException(
        `La obligación ${obligacion.id} ya tiene un pago registrado`,
      );
    }
  }

  async pagarConPasarela(
    dto: PagarPasarelaDto,
    user: { id: number; rol: Rol },
  ) {
    const obligacion = await this.obligacionesService.findOne(
      dto.id_obligacion,
      user,
    );
    this.validarObligacionPagable(obligacion);

    return await this.prisma.$transaction((tx) =>
      this.createPostulante(
        {
          id_obligacion: obligacion.id,
          id_estudiante: obligacion.id_estudiante,
          monto: Number(obligacion.monto),
          metodo_pago: MetodoPago.PASARELA,
          currency: dto.currency,
          datos_pago: dto.datos_pago,
        },
        tx,
      ),
    );
  }

  async create(createPagoDto: CreatePagoDto) {
    const { id_obligacion, monto, metodo_pago, referencia } = createPagoDto;

    const obligacion = await this.obligacionesService.findOne(id_obligacion);
    this.validarObligacionPagable(obligacion);

    const montoObligacion = Number(obligacion.monto);
    if (Number(monto) !== montoObligacion) {
      throw new BadRequestException(
        `El monto enviado (${monto}) debe coincidir con el monto de la obligación (${montoObligacion})`,
      );
    }

    return await this.prisma.pago.create({
      data: {
        id_obligacion,
        monto,
        metodo_pago,
        ...(referencia !== undefined && { referencia }),
      },
      include: pagoInclude,
    });
  }

  async findAll(
    filtros?: {
      estado_validacion?: EstadoValidacionPago;
      id_estudiante?: number;
      concepto?: ConceptoObligacion;
    },
    user?: { id: number; rol: Rol },
  ) {
    const id_estudiante =
      user?.rol === Rol.ESTUDIANTE ? user.id : filtros?.id_estudiante;

    if (user?.rol !== Rol.ESTUDIANTE && id_estudiante !== undefined) {
      await this.estudiantesService.findOne(id_estudiante);
    }

    return await this.prisma.pago.findMany({
      orderBy: { fecha_pago: 'desc' },
      where: {
        ...(filtros?.estado_validacion !== undefined && {
          estado_validacion: filtros.estado_validacion,
        }),
        ...((id_estudiante !== undefined || filtros?.concepto !== undefined) && {
          obligacion: {
            ...(id_estudiante !== undefined && { id_estudiante }),
            ...(filtros?.concepto !== undefined && { concepto: filtros.concepto }),
          },
        }),
      },
      include: pagoInclude,
    });
  }

  async findOne(id: number, user?: { id: number; rol: Rol }) {
    const pago = await this.prisma.pago.findUnique({
      where: { id },
      include: pagoInclude,
    });
    if (!pago) {
      throw new NotFoundException(`El pago con id ${id} no existe`);
    }
    if (
      user?.rol === Rol.ESTUDIANTE &&
      pago.obligacion.id_estudiante !== user.id
    ) {
      throw new ForbiddenException('No tienes permiso para ver este pago');
    }
    return pago;
  }

  async validar(
    id: number,
    estadoValidacion: EstadoValidacionPago,
    idValidadoPor: number,
  ) {
    const pago = await this.findOne(id);
    if (pago.estado_validacion === EstadoValidacionPago.APROBADO) {
      throw new ConflictException(`El pago con id ${id} ya fue aprobado`);
    }

    const validador = await this.usuariosService.findOne(idValidadoPor);
    if (
      validador.rol !== Rol.ADMINISTRADOR &&
      validador.rol !== Rol.RECEPCIONISTA
    ) {
      throw new ForbiddenException(
        `El usuario con id ${idValidadoPor} no tiene permiso para validar pagos`,
      );
    }

    return await this.prisma.$transaction(async (tx) => {
      if (estadoValidacion === EstadoValidacionPago.APROBADO) {
        await tx.obligacion.update({
          where: { id: pago.id_obligacion },
          data: { estado: EstadoObligacion.PAGADO },
        });
      }

      return await tx.pago.update({
        where: { id },
        data: {
          estado_validacion: estadoValidacion,
          id_validado_por: idValidadoPor,
          fecha_validacion: new Date(),
        },
        include: pagoInclude,
      });
    });
  }

  async handleWebhook(body: {
    id_transaccion?: string;
    id?: string;
    status?: string;
  }) {
    const referencia = body.id_transaccion ?? body.id;
    if (!referencia) {
      return { received: true, updated: false };
    }

    const pago = await this.prisma.pago.findFirst({
      where: { referencia },
    });
    if (!pago) {
      return { received: true, updated: false };
    }

    const status = body.status?.toUpperCase();
    if (status === 'SUCCEEDED') {
      await this.prisma.$transaction(async (tx) => {
        await tx.pago.update({
          where: { id: pago.id },
          data: {
            estado_validacion: EstadoValidacionPago.APROBADO,
            fecha_validacion: new Date(),
          },
        });
        await tx.obligacion.update({
          where: { id: pago.id_obligacion },
          data: { estado: EstadoObligacion.PAGADO },
        });
      });
    } else if (status === 'FAILED') {
      await this.prisma.pago.update({
        where: { id: pago.id },
        data: {
          estado_validacion: EstadoValidacionPago.RECHAZADO,
          fecha_validacion: new Date(),
        },
      });
    }

    return { received: true, updated: true };
  }
}
