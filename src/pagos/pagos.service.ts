import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreatePagoDto } from './dto/create-pago.dto.js';
import { UpdatePagoDto } from './dto/update-pago.dto.js';
import { ValidarPagoDto } from './dto/validar-pago.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';
import { ObligacionesService } from '../obligaciones/obligaciones.service.js';
import { UsuariosService } from '../usuarios/usuarios.service.js';
import { MockpayService } from './gateways/mockpay/mockpay.service.js';
import { DatosPagoDto } from './dto/datos-pago.dto.js';
import {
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

  async create(createPagoDto: CreatePagoDto) {
    const { id_obligacion, monto, metodo_pago, referencia } = createPagoDto;

    const obligacion = await this.obligacionesService.findOne(id_obligacion);

    if (obligacion.estado === EstadoObligacion.ANULADO) {
      throw new ConflictException(
        `La obligación ${id_obligacion} está anulada`,
      );
    }
    if (obligacion.estado === EstadoObligacion.PAGADO || obligacion.pago) {
      throw new ConflictException(
        `La obligación ${id_obligacion} ya tiene un pago registrado`,
      );
    }

    return await this.prisma.pago.create({
      data: {
        ...createPagoDto,
        ...(referencia !== undefined && { referencia }),
      },
      include: pagoInclude,
    });
  }

  async findAll(estado_validacion?: EstadoValidacionPago) {
    return await this.prisma.pago.findMany({
      orderBy: { fecha_pago: 'desc' },
      where: {
        ...(estado_validacion !== undefined && { estado_validacion }),
      },
      include: pagoInclude,
    });
  }

  async findOne(id: number) {
    const pago = await this.prisma.pago.findUnique({
      where: { id },
      include: pagoInclude,
    });
    if (!pago) {
      throw new NotFoundException(`El pago con id ${id} no existe`);
    }
    return pago;
  }

  async validar(id: number, validarPagoDto: ValidarPagoDto) {
    const pago = await this.findOne(id);
    const validador = await this.usuariosService.findOne(validarPagoDto.id_validado_por);
    if (validador.rol !== Rol.ADMINISTRADOR && validador.rol !== Rol.RECEPCIONISTA) {
      throw new ConflictException(
        `El usuario con id ${validarPagoDto.id_validado_por} no tiene permiso`,
      );
    }

    return await this.prisma.$transaction(async (tx) => {
      const pagoActualizado = await tx.pago.update({
        where: { id },
        data: {
          estado_validacion: validarPagoDto.estado_validacion,
          id_validado_por: validarPagoDto.id_validado_por,
          fecha_validacion: new Date(),
        },
        include: pagoInclude,
      });

      // Si esta registrado en la Plataforma Pasarela
      if (validarPagoDto.estado_validacion === EstadoValidacionPago.APROBADO) {
        await tx.obligacion.update({
          where: { id: pago.id_obligacion },
          data: { estado: EstadoObligacion.PAGADO },
        });
      }

      return pagoActualizado;
    });
  }

  async update(id: number, updatePagoDto: UpdatePagoDto) {
    await this.findOne(id);
    return await this.prisma.pago.update({
      where: { id },
      data: updatePagoDto,
      include: pagoInclude,
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    return await this.prisma.pago.delete({
      where: { id },
      include: pagoInclude,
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
