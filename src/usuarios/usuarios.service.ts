import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateUsuarioDto } from './dto/create-usuario.dto.js';
import { CreatePostulanteDto } from './dto/create-postulante.dto.js';
import { UpdateUsuarioDto } from './dto/update-usuario.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';
import {
  EstadoUsuario,
  EstadoValidacionPago,
  MetodoPago,
  Rol,
} from '../generated/prisma/enums.js';
import * as bcrypt from 'bcryptjs';

export const postulanteSelect = {
  id: true,
  email: true,
  nombre_completo: true,
  estado_operativo: true,
  fecha_creacion: true,
  fecha_aprobacion: true,
  estudiante: {
    select: {
      codigo_matricula: true,
      tutor: {
        select: { nombre_completo: true },
      },
      matriculas: {
        select: {
          id: true,
          estado: true,
          periodo: { select: { nombre: true } },
        },
      },
      obligaciones: {
        select: {
          descripcion: true,
          monto: true,
          estado: true,
          pago: {
            select: {
              metodo_pago: true,
              estado_validacion: true,
              fecha_pago: true,
              referencia: true,
            },
          },
        },
      },
    },
  },
} satisfies Prisma.UsuarioSelect;

@Injectable()
export class UsuariosService {
  constructor(private readonly prisma: PrismaService) { }

  async create(
    createUsuarioDto: CreateUsuarioDto,
    tx: Prisma.TransactionClient = this.prisma,
  ) {
    const passwordHash = await bcrypt.hash(createUsuarioDto.password, 10);
    return await tx.usuario.create({
      data: { ...createUsuarioDto, password: passwordHash },
      select: { id: true, email: true, rol: true, nombre_completo: true },
    });
  }

  async createPostulante(
    createPostulanteDto: CreatePostulanteDto,
    tx: Prisma.TransactionClient = this.prisma,
  ) {
    const passwordHash = await bcrypt.hash(createPostulanteDto.password, 10);
    return await tx.usuario.create({
      data: {
        ...createPostulanteDto,
        password: passwordHash,
        rol: Rol.ESTUDIANTE,
        estado_operativo: EstadoUsuario.PENDIENTE,
      },
      select: {
        id: true,
        email: true,
        rol: true,
        nombre_completo: true,
        estado_operativo: true,
      },
    });
  }

  // activos
  async findAll() {
    return await this.prisma.usuario.findMany({
      orderBy: { id: 'asc' },
      where: {
        fecha_eliminacion: null,
      },
      omit: { password: true, fecha_eliminacion: true },
    });
  }

  async findPostulantesPendientes(filtros?: {
    metodo_pago?: MetodoPago;
    estado_validacion?: EstadoValidacionPago;
    search?: string;
  }) {
    const { metodo_pago, estado_validacion, search } = filtros ?? {};

    return await this.prisma.usuario.findMany({
      orderBy: { fecha_creacion: 'asc' },
      where: {
        rol: Rol.ESTUDIANTE,
        estado_operativo: EstadoUsuario.PENDIENTE,
        fecha_eliminacion: null,
        ...(search && {
          OR: [
            { nombre_completo: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
          ],
        }),
        ...((metodo_pago || estado_validacion) && {
          estudiante: {
            obligaciones: {
              some: {
                pago: {
                  ...(metodo_pago && { metodo_pago }),
                  ...(estado_validacion && { estado_validacion }),
                },
              },
            },
          },
        }),
      },
      select: postulanteSelect,
    });
  }

  async findPostulanteById(
    id: number,
    tx: Prisma.TransactionClient = this.prisma,
  ) {
    const postulante = await tx.usuario.findFirst({
      where: {
        id,
        rol: Rol.ESTUDIANTE,
        fecha_eliminacion: null,
      },
      select: postulanteSelect,
    });
    if (!postulante) {
      throw new NotFoundException(`El postulante con id ${id} no existe`);
    }
    return postulante;
  }

  async aprobarPostulante(
    id: number,
    id_aprobado_por: number,
    tx: Prisma.TransactionClient = this.prisma,
  ) {
    return await tx.usuario.update({
      where: { id },
      data: {
        estado_operativo: EstadoUsuario.ACTIVO,
        id_aprobado_por,
        fecha_aprobacion: new Date(),
      },
      select: postulanteSelect,
    });
  }

  async findOne(id: number, tx: Prisma.TransactionClient = this.prisma) {
    const usuario = await tx.usuario.findUnique({
      where: { id },
      omit: { password: true, fecha_eliminacion: true },
    });
    if (!usuario) {
      throw new NotFoundException('el usuario con este id no existe');
    }
    return usuario;
  }

  async findByEmail(email: string) {
    return this.prisma.usuario.findUnique({ where: { email } });
  }

  async update(id: number, updateUsuarioDto: UpdateUsuarioDto) {
    const fechaEliminacionData =
      updateUsuarioDto.estado_operativo === EstadoUsuario.INACTIVO
        ? { fecha_eliminacion: new Date() }
        : updateUsuarioDto.estado_operativo === EstadoUsuario.ACTIVO
          ? { fecha_eliminacion: null }
          : {};

    return await this.prisma.usuario.update({
      where: { id },
      data: {
        ...updateUsuarioDto,
        ...fechaEliminacionData,
      },
      omit: { password: true },
    });
  }

  //soft delete
  async remove(id: number) {
    return await this.prisma.usuario.update({
      where: { id },
      data: {
        estado_operativo: EstadoUsuario.INACTIVO,
        fecha_eliminacion: new Date(),
      },
      omit: { password: true },
    });
  }

  async restore(id: number) {
    return await this.prisma.usuario.update({
      where: { id },
      data: {
        estado_operativo: EstadoUsuario.ACTIVO,
        fecha_eliminacion: null,
      },
      omit: { password: true },
    });
  }
}
