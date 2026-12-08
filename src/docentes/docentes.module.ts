import { Module } from '@nestjs/common';
import { DocentesService } from './docentes.service.js';
import { DocentesController } from './docentes.controller.js';
import { UsuariosModule } from '../usuarios/usuarios.module.js';

@Module({
  controllers: [DocentesController],
  providers: [DocentesService],
  imports: [UsuariosModule]
})
export class DocentesModule { }
