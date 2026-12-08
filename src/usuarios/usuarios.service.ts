import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateUsuarioDto } from './dto/create-usuario.dto.js';
import { CreatePostulanteDto } from './dto/create-postulante.dto.js';
import { UpdateUsuarioDto } from './dto/update-usuario.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { EstadoUsuario, Rol } from '../generated/prisma/enums.js';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UsuariosService {
  constructor(private readonly prisma: PrismaService) { }

  async create(createUsuarioDto: CreateUsuarioDto) {
    const passwordHash = await bcrypt.hash(createUsuarioDto.password, 10);
    return await this.prisma.usuario.create({
      data: { ...createUsuarioDto, password: passwordHash },
      select: { id: true, email: true, rol: true, nombre_completo: true },
    });
  }

  async createPostulante(createPostulanteDto: CreatePostulanteDto) {
    const passwordHash = await bcrypt.hash(createPostulanteDto.password, 10);
    return await this.prisma.usuario.create({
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

  async findOne(id: number) {
    const usuario = await this.prisma.usuario.findUnique({ where: { id } });
    if (!usuario) {
      throw new NotFoundException('el usuario con este id no existe');
    }
    return this.prisma.usuario.findUnique({
      where: { id },
      omit: { password: true, fecha_eliminacion: true },
    });
  }

  async findByEmail(email: string) {
    return this.prisma.usuario.findUnique({ where: { email } });
  }

  async update(id: number, updateUsuarioDto: UpdateUsuarioDto) {
    return await this.prisma.usuario.update({
      where: { id },
      data: updateUsuarioDto,
      omit: { password: true },
    });
  }

  //soft delete
  async remove(id: number) {
    return await this.prisma.usuario.update({
      where: { id },
      data: {
        fecha_eliminacion: new Date(),
      },
    });
  }

  async restore(id: number) {
    return await this.prisma.usuario.update({
      where: { id },
      data: {
        fecha_eliminacion: null,
      },
    });
  }
}
