import {
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaService } from '../prisma/prisma.service.js';
import { UsuariosService } from '../usuarios/usuarios.service.js';
import { DocentesService } from '../docentes/docentes.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { EstadoUsuario, Rol } from '../generated/prisma/enums.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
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

  async login(dto: LoginDto) {
    const user = await this.usuariosService.findByEmail(dto.email);
    if (!user || !(await bcrypt.compare(dto.password, user.password))) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    if (
      user.fecha_eliminacion ||
      user.estado_operativo !== EstadoUsuario.ACTIVO
    ) {
      throw new ForbiddenException(
        `Tu cuenta se encuentra en estado ${user.estado_operativo} y no puede iniciar sesión`,
      );
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, rol: user.rol, nombre_completo: user.nombre_completo },
      process.env.JWT_SECRET as string,
      { expiresIn: '8h' },
    );

    return {
      token,
      usuario: {
        id: user.id,
        email: user.email,
        rol: user.rol,
        nombre_completo: user.nombre_completo,
      },
    };
  }
}
