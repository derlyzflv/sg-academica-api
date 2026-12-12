import { Module } from '@nestjs/common';
import { ObligacionesService } from './obligaciones.service.js';
import { ObligacionesController } from './obligaciones.controller.js';
import { EstudiantesModule } from '../estudiantes/estudiantes.module.js';

@Module({
  imports: [EstudiantesModule],
  controllers: [ObligacionesController],
  providers: [ObligacionesService],
  exports: [ObligacionesService],
})
export class ObligacionesModule {}
