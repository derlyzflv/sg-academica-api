import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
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
} satisfies Prisma.ObligacionInclude;

@Injectable()
export class ObligacionesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly estudiantesService: EstudiantesService,
  ) { }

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
        id_estudiante: data.id_estudiante,
        descripcion: data.descripcion,
        monto: data.monto,
        fecha_emision: data.fecha_emision,
        fecha_vencimiento: data.fecha_vencimiento,
        concepto: ConceptoObligacion.MATRICULA,
      },
    });
  }

  async findAll(
    id_estudiante?: number,
    estado?: EstadoObligacion,
    concepto?: ConceptoObligacion,
  ) {
    if (id_estudiante !== undefined) {
      await this.estudiantesService.findOne(id_estudiante);
    }

    return await this.prisma.obligacion.findMany({
      orderBy: { fecha_vencimiento: 'asc' },
      where: {
        ...(id_estudiante !== undefined && { id_estudiante }),
        ...(estado !== undefined && { estado }),
        ...(concepto !== undefined && { concepto }),
      },
      include: obligacionInclude,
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
}
