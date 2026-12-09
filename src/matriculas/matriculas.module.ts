import { Module } from '@nestjs/common';
import { MatriculasService } from './matriculas.service.js';
import { MatriculasController } from './matriculas.controller.js';
import { EstudiantesModule } from '../estudiantes/estudiantes.module.js';
import { PeriodosModule } from '../periodos/periodos.module.js';

@Module({
  imports: [EstudiantesModule, PeriodosModule],
  controllers: [MatriculasController],
  providers: [MatriculasService],
  exports: [MatriculasService],
})
export class MatriculasModule {}
