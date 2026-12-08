import { Module } from '@nestjs/common';
import { EstudiantesService } from './estudiantes.service.js';
import { EstudiantesController } from './estudiantes.controller.js';
import { TutoresModule } from '../tutores/tutores.module.js';
import { UsuariosModule } from '../usuarios/usuarios.module.js';
@Module({
  imports: [UsuariosModule, TutoresModule],
  controllers: [EstudiantesController],
  providers: [EstudiantesService],
  exports: [EstudiantesService],
})
export class EstudiantesModule { }
