import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { UsuariosModule } from '../usuarios/usuarios.module.js';
import { DocentesModule } from '../docentes/docentes.module.js';

@Module({
  imports: [UsuariosModule, DocentesModule],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule {}
