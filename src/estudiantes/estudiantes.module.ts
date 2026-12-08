import { Module } from '@nestjs/common';
import { EstudiantesService } from './estudiantes.service.js';
import { EstudiantesController } from './estudiantes.controller.js';
import { TutoresModule } from '../tutores/tutores.module.js';

@Module({
  imports: [TutoresModule],
  controllers: [EstudiantesController],
  providers: [EstudiantesService],
})
export class EstudiantesModule {}
