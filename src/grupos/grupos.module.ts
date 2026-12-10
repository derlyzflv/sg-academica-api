import { Module } from '@nestjs/common';
import { GruposService } from './grupos.service.js';
import { GruposController } from './grupos.controller.js';
import { MateriasModule } from '../materias/materias.module.js';
import { PeriodosModule } from '../periodos/periodos.module.js';
import { DocentesModule } from '../docentes/docentes.module.js';
import { HorariosModule } from '../horarios/horarios.module.js';

@Module({
  imports: [MateriasModule, PeriodosModule, DocentesModule, HorariosModule],
  controllers: [GruposController],
  providers: [GruposService],
  exports: [GruposService],
})
export class GruposModule {}
