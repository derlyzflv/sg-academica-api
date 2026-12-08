import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreatePagoDto } from './dto/create-pago.dto.js';
import { UpdatePagoDto } from './dto/update-pago.dto.js';
import { ValidarPagoDto } from './dto/validar-pago.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { ObligacionesService } from '../obligaciones/obligaciones.service.js';
import { UsuariosService } from '../usuarios/usuarios.service.js';
import {
  EstadoObligacion,
  EstadoValidacionPago,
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
  ) { }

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
}
