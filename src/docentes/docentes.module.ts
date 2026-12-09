import { Module } from '@nestjs/common';
import { DocentesService } from './docentes.service.js';
import { DocentesController } from './docentes.controller.js';
import { UsuariosModule } from '../usuarios/usuarios.module.js';

@Module({
  imports: [UsuariosModule],
  controllers: [DocentesController],
  providers: [DocentesService],
  exports: [DocentesService],
})
export class DocentesModule { }
