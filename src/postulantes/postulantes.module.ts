import { Module } from '@nestjs/common';
import { PostulantesService } from './postulantes.service.js';
import { PostulantesController } from './postulantes.controller.js';
import { UsuariosModule } from '../usuarios/usuarios.module.js';
import { EstudiantesModule } from '../estudiantes/estudiantes.module.js';
import { ObligacionesModule } from '../obligaciones/obligaciones.module.js';
import { PeriodosModule } from '../periodos/periodos.module.js';
import { PagosModule } from '../pagos/pagos.module.js';
import { MatriculasModule } from '../matriculas/matriculas.module.js';

@Module({
  imports: [
    UsuariosModule,
    EstudiantesModule,
    ObligacionesModule,
    PeriodosModule,
    PagosModule,
    MatriculasModule,
  ],
  controllers: [PostulantesController],
  providers: [PostulantesService],
})
export class PostulantesModule {}
