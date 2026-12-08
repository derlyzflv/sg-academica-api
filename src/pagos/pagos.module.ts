import { Module } from '@nestjs/common';
import { PagosService } from './pagos.service.js';
import { PagosController } from './pagos.controller.js';
import { ObligacionesModule } from '../obligaciones/obligaciones.module.js';
import { UsuariosModule } from '../usuarios/usuarios.module.js';

@Module({
  imports: [ObligacionesModule, UsuariosModule],
  controllers: [PagosController],
  providers: [PagosService],
})
export class PagosModule {}
