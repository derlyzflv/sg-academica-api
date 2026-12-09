import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateDocenteDto } from './dto/create-docente.dto.js';
import { UpdateDocenteDto } from './dto/update-docente.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';
import { UsuariosService } from '../usuarios/usuarios.service.js';
import { Rol } from '../generated/prisma/enums.js';

const docenteInclude = {
  usuario: {
    omit: { password: true, fecha_eliminacion: true },
  },
} as const;

@Injectable()
export class DocentesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly usuariosService: UsuariosService,
  ) { }

  async create(createDocenteDto: CreateDocenteDto) {
    const { id, especialidad, fecha_contratacion } = createDocenteDto;

    const usuario = await this.usuariosService.findOne(id);
    if (!usuario) {
      throw new NotFoundException(`El usuario con id ${id} no existe`);
    }
    if (usuario.rol !== Rol.DOCENTE) {
      throw new ConflictException(`El usuario con id ${id} no es docente`);
    }

    const existeDocente = await this.prisma.docente.findUnique({
      where: { id },
    });
    if (existeDocente) {
      throw new ConflictException(
        `El usuario con id ${id} ya está registrado como docente`,
      );
    }

    return await this.prisma.docente.create({
      data: {
        especialidad,
        fecha_contratacion: new Date(fecha_contratacion),
        usuario: { connect: { id } },
      },
      include: docenteInclude,
    });
  }

  async createRegistro(
    data: { id: number; especialidad: string; fecha_contratacion: string },
    tx: Prisma.TransactionClient = this.prisma,
  ) {
    return await tx.docente.create({
      data: {
        especialidad: data.especialidad,
        fecha_contratacion: new Date(data.fecha_contratacion),
        usuario: { connect: { id: data.id } },
      },
    });
  }

  async findAll(especialidad?: string) {
    return await this.prisma.docente.findMany({
      orderBy: { id: 'asc' },
      where: {
        usuario: { fecha_eliminacion: null },
        ...(especialidad && {
          especialidad: { contains: especialidad, mode: 'insensitive' },
        }),
      },
      include: docenteInclude,
    });
  }

  async findOne(id: number) {
    const docente = await this.prisma.docente.findUnique({
      where: { id },
      include: docenteInclude,
    });
    if (!docente) {
      throw new NotFoundException(`El docente con id ${id} no existe`);
    }
    return docente;
  }

  async update(id: number, updateDocenteDto: UpdateDocenteDto) {
    await this.findOne(id);
    const { especialidad, fecha_contratacion } = updateDocenteDto;

    return await this.prisma.docente.update({
      where: { id },
      data: {
        ...(especialidad !== undefined && { especialidad }),
        ...(fecha_contratacion !== undefined && {
          fecha_contratacion: new Date(fecha_contratacion),
        }),
      },
      include: docenteInclude,
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    return await this.prisma.docente.delete({
      where: { id },
      include: docenteInclude,
    });
  }
}
