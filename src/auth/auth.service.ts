import { ForbiddenException, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service.js';
import { UsuariosService } from '../usuarios/usuarios.service.js';
import { DocentesService } from '../docentes/docentes.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { EstadoUsuario, Rol } from '../generated/prisma/enums.js';

export interface AuthenticatedUser {
  id: number;
  email: string;
  rol: Rol;
  nombre_completo: string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly usuariosService: UsuariosService,
    private readonly docentesService: DocentesService,
  ) { }

  async register(dto: RegisterDto) {
    const { especialidad, fecha_contratacion, ...usuarioData } = dto;

    if (dto.rol === Rol.DOCENTE) {
      return await this.prisma.$transaction(async (tx) => {
        const usuario = await this.usuariosService.create(
          {
            ...usuarioData,
            estado_operativo: EstadoUsuario.ACTIVO,
          },
          tx,
        );

        const docente = await this.docentesService.createRegistro(
          {
            id: usuario.id,
            especialidad: especialidad!,
            fecha_contratacion: fecha_contratacion!,
          },
          tx,
        );

        return { ...usuario, docente };
      });
    }

    return await this.usuariosService.create({
      ...usuarioData,
      estado_operativo: EstadoUsuario.ACTIVO,
    });
  }

  async validateUser(
    email: string,
    password: string,
  ): Promise<AuthenticatedUser | null> {
    const user = await this.usuariosService.findByEmail(email);
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return null;
    }

    if (
      user.fecha_eliminacion ||
      user.estado_operativo !== EstadoUsuario.ACTIVO
    ) {
      throw new ForbiddenException(
        `Tu cuenta se encuentra en estado ${user.estado_operativo} y no puede iniciar sesión`,
      );
    }

    return {
      id: user.id,
      email: user.email,
      rol: user.rol,
      nombre_completo: user.nombre_completo,
    };
  }

  login(user: AuthenticatedUser) {
    const payload = {
      sub: user.id,
      id: user.id,
      email: user.email,
      rol: user.rol,
    };

    return {
      access_token: this.jwtService.sign(payload),
      usuario: user,
    };
  }
}
