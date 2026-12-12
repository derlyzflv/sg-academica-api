import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreatePostulanteDto } from './dto/create-postulante.dto.js';
import { UpdateUsuarioDto } from './dto/update-usuario.dto.js';
import { RegisterDto } from '../auth/dto/register.dto.js';
import { MyUpdateDto } from '../auth/dto/my-update.dto.js';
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
          concepto: true,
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

  private async verificarEmailDisponible(
    email: string,
    excludeId?: number,
    tx: Prisma.TransactionClient = this.prisma,
  ) {
    const existente = await tx.usuario.findUnique({ where: { email } });
    if (existente && existente.id !== excludeId) {
      throw new ConflictException(`El email ${email} ya está en uso`);
    }
  }

  async create(dto: RegisterDto) {
    await this.verificarEmailDisponible(dto.email);
    const passwordHash = await bcrypt.hash(dto.password, 10);

    return await this.prisma.usuario.create({
      data: {
        email: dto.email,
        nombre_completo: dto.nombre_completo,
        rol: dto.rol,
        password: passwordHash,
        estado_operativo: EstadoUsuario.ACTIVO,
        ...(dto.rol === Rol.DOCENTE && {
          docente: {
            create: {
              especialidad: dto.especialidad!,
              fecha_contratacion: new Date(dto.fecha_contratacion!),
            },
          },
        }),
      },
      select: {
        id: true,
        email: true,
        rol: true,
        nombre_completo: true,
        ...(dto.rol === Rol.DOCENTE && { docente: true }),
      },
    });
  }

  async createPostulante(
    createPostulanteDto: CreatePostulanteDto,
    tx: Prisma.TransactionClient = this.prisma,
  ) {
    await this.verificarEmailDisponible(createPostulanteDto.email, undefined, tx);
    const passwordHash = await bcrypt.hash(createPostulanteDto.password, 10);
    return await tx.usuario.create({
      data: {
        email: createPostulanteDto.email,
        nombre_completo: createPostulanteDto.nombre_completo,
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

  async findAll(filtros?: {
    rol?: Rol;
    estado_operativo?: EstadoUsuario;
    search?: string;
  }) {
    const { rol, estado_operativo, search } = filtros ?? {};

    return await this.prisma.usuario.findMany({
      orderBy: { id: 'asc' },
      where: {
        ...(rol && { rol }),
        ...(estado_operativo
          ? { estado_operativo }
          : { fecha_eliminacion: null }),
        ...(search && {
          OR: [
            { nombre_completo: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
          ],
        }),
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

  async updatePerfil(id: number, rol: Rol, dto: MyUpdateDto) {
    await this.findOne(id);
    if (dto.email) {
      await this.verificarEmailDisponible(dto.email, id);
    }

    const password = dto.password
      ? await bcrypt.hash(dto.password, 10)
      : undefined;

    return await this.prisma.usuario.update({
      where: { id },
      data: {
        ...(dto.nombre_completo && { nombre_completo: dto.nombre_completo }),
        ...(dto.email && { email: dto.email }),
        ...(password && { password }),
        ...(rol === Rol.ESTUDIANTE &&
          dto.nombre_tutor && {
            estudiante: {
              update: {
                tutor: {
                  update: { nombre_completo: dto.nombre_tutor },
                },
              },
            },
          }),
        ...(rol === Rol.DOCENTE &&
          dto.especialidad && {
            docente: {
              update: { especialidad: dto.especialidad },
            },
          }),
      },
      select: {
        id: true,
        email: true,
        rol: true,
        nombre_completo: true,
        ...(rol === Rol.ESTUDIANTE && {
          estudiante: { select: { codigo_matricula: true, tutor: true } },
        }),
        ...(rol === Rol.DOCENTE && {
          docente: { select: { especialidad: true, fecha_contratacion: true } },
        }),
      },
    });
  }

  async update(id: number, updateUsuarioDto: UpdateUsuarioDto) {
    await this.findOne(id);
    if (updateUsuarioDto.email) {
      await this.verificarEmailDisponible(updateUsuarioDto.email, id);
    }

    const password = updateUsuarioDto.password
      ? await bcrypt.hash(updateUsuarioDto.password, 10)
      : undefined;

    const fechaEliminacionData =
      updateUsuarioDto.estado_operativo === EstadoUsuario.INACTIVO
        ? { fecha_eliminacion: new Date() }
        : updateUsuarioDto.estado_operativo === EstadoUsuario.ACTIVO
          ? { fecha_eliminacion: null }
          : {};

    return await this.prisma.usuario.update({
      where: { id },
      data: {
        ...(updateUsuarioDto.email && { email: updateUsuarioDto.email }),
        ...(updateUsuarioDto.nombre_completo && {
          nombre_completo: updateUsuarioDto.nombre_completo,
        }),
        ...(updateUsuarioDto.estado_operativo && {
          estado_operativo: updateUsuarioDto.estado_operativo,
        }),
        ...(password && { password }),
        ...fechaEliminacionData,
      },
      omit: { password: true },
    });
  }

  //soft delete
  async remove(id: number) {
    await this.findOne(id);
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
    const usuario = await this.prisma.usuario.findUnique({ where: { id } });
    if (!usuario) {
      throw new NotFoundException('el usuario con este id no existe');
    }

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
