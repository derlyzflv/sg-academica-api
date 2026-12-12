import { ForbiddenException, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { UsuariosService } from '../usuarios/usuarios.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { MyUpdateDto } from './dto/my-update.dto.js';
import { EstadoUsuario, Rol } from '../generated/prisma/enums.js';

export interface JwtPayload {
  sub: number;
  id: number;
  email: string;
  rol: Rol;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly usuariosService: UsuariosService,
  ) { }

  register(dto: RegisterDto) {
    return this.usuariosService.create(dto);
  }

  myUpdate(user: any, dto: MyUpdateDto) {
    return this.usuariosService.updatePerfil(user.id, user.rol, dto);
  }

  async validateUser(
    email: string,
    password: string,
  ): Promise<any> {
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

    const {
      password: _password,
      fecha_eliminacion: _fechaEliminacion,
      ...result
    } = user;
    return result;
  }

  async login(user: any) {
    const payload: JwtPayload = {
      sub: user.id,
      id: user.id,
      email: user.email,
      rol: user.rol,
    };

    return {
      access_token: await this.jwtService.signAsync(payload),
      usuario: {
        id: user.id,
        email: user.email,
        rol: user.rol,
        nombre_completo: user.nombre_completo,
      },
    };
  }
}
