import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateObligacionDto } from './dto/create-obligacion.dto.js';
import { UpdateObligacionDto } from './dto/update-obligacion.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';
import { EstudiantesService } from '../estudiantes/estudiantes.service.js';
import {
  ConceptoObligacion,
  EstadoObligacion,
  Rol,
} from '../generated/prisma/enums.js';

const obligacionInclude = {
  estudiante: {
    include: {
      usuario: {
        omit: { password: true, fecha_eliminacion: true },
      },
    },
  },
  pago: true,
} as const;

@Injectable()
export class ObligacionesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly estudiantesService: EstudiantesService,
  ) { }

  /*
  async create(createObligacionDto: CreateObligacionDto) {
    const {
      id_estudiante,
      concepto,
      descripcion,
      monto,
      fecha_emision,
      fecha_vencimiento,
    } = createObligacionDto;

    await this.estudiantesService.findOne(id_estudiante);

    const fechaEmisionDate = fecha_emision
      ? new Date(fecha_emision)
      : new Date();
    const fechaVencimientoDate = new Date(fecha_vencimiento);

    if (fechaVencimientoDate < fechaEmisionDate) {
      throw new BadRequestException(
        'fecha_vencimiento no puede ser anterior a fecha_emision',
      );
    }
    */
  async create(data: CreateObligacionDto) {
    await this.estudiantesService.findOne(data.id_estudiante);
    const fechaEmisionDate = data.fecha_emision
      ? new Date(data.fecha_emision)
      : new Date();
    const fechaVencimientoDate = new Date(data.fecha_vencimiento);
    if (fechaVencimientoDate < fechaEmisionDate) {
      throw new BadRequestException(
        'fecha_vencimiento no puede ser anterior a fecha_emision',
      );
    }
    return await this.prisma.obligacion.create({
      data: {
        ...data,
        ...(data.fecha_emision !== undefined && {
          fecha_emision: fechaEmisionDate,
        }),
        fecha_vencimiento: fechaVencimientoDate,
      },
      include: obligacionInclude,
    });
  }

  async createPostulante(
    data: {
      id_estudiante: number;
      descripcion: string;
      monto: number;
      fecha_emision: Date;
      fecha_vencimiento: Date;
    },
    tx: Prisma.TransactionClient = this.prisma,
  ) {
    return await tx.obligacion.create({
      data: {
        ...data,
        concepto: ConceptoObligacion.MATRICULA,
      },
      include: obligacionInclude,
    });
  }

  async findAll(
    id_estudiante?: number,
    estado?: EstadoObligacion,
    concepto?: ConceptoObligacion,
  ) {
    if (id_estudiante) await this.estudiantesService.findOne(id_estudiante);

    return await this.prisma.obligacion.findMany({
      orderBy: { fecha_vencimiento: 'asc' },
      where: {
        ...(id_estudiante !== undefined && { id_estudiante }),
        ...(estado !== undefined && { estado }),
        ...(concepto !== undefined && { concepto }),
      },
      include: { estudiante: true, pago: true },
    });
  }

  async findOne(id: number, user?: { id: number; rol: Rol }) {
    const obligacion = await this.prisma.obligacion.findUnique({
      where: { id },
      include: obligacionInclude,
    });
    if (!obligacion) {
      throw new NotFoundException(`La obligación con id ${id} no existe`);
    }
    if (user?.rol === Rol.ESTUDIANTE && obligacion.id_estudiante !== user.id) {
      throw new ForbiddenException('No tienes permiso para ver esta obligación');
    }
    return obligacion;
  }

  async update(id: number, updateObligacionDto: UpdateObligacionDto) {
    const actual = await this.findOne(id);

    if (updateObligacionDto.id_estudiante !== undefined) {
      await this.estudiantesService.findOne(updateObligacionDto.id_estudiante);
    }

    const fechaEmision = updateObligacionDto.fecha_emision
      ? new Date(updateObligacionDto.fecha_emision)
      : actual.fecha_emision;
    const fechaVencimiento = updateObligacionDto.fecha_vencimiento
      ? new Date(updateObligacionDto.fecha_vencimiento)
      : actual.fecha_vencimiento;

    if (fechaVencimiento < fechaEmision) {
      throw new BadRequestException(
        'fecha_vencimiento no puede ser anterior a fecha_emision',
      );
    }

    return await this.prisma.obligacion.update({
      where: { id },
      data: {
        ...updateObligacionDto,
        ...(updateObligacionDto.fecha_emision !== undefined && {
          fecha_emision: fechaEmision,
        }),
        ...(updateObligacionDto.fecha_vencimiento !== undefined && {
          fecha_vencimiento: fechaVencimiento,
        }),
      },
      include: obligacionInclude,
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    return await this.prisma.obligacion.update({
      where: { id },
      data: { estado: EstadoObligacion.ANULADO },
      include: obligacionInclude,
    });
  }

  async restore(id: number) {
    await this.findOne(id);
    return await this.prisma.obligacion.update({
      where: { id },
      data: { estado: EstadoObligacion.PENDIENTE },
      include: obligacionInclude,
    });
  }
}
