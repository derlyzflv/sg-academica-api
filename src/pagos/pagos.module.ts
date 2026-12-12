import { Module } from '@nestjs/common';
import { PagosService } from './pagos.service.js';
import { PagosController } from './pagos.controller.js';
import { ObligacionesModule } from '../obligaciones/obligaciones.module.js';
import { UsuariosModule } from '../usuarios/usuarios.module.js';
import { EstudiantesModule } from '../estudiantes/estudiantes.module.js';
import { MockpayModule } from './gateways/mockpay/mockpay.module.js';

@Module({
  imports: [
    ObligacionesModule,
    UsuariosModule,
    EstudiantesModule,
    MockpayModule,
  ],
  controllers: [PagosController],
  providers: [PagosService],
  exports: [PagosService, MockpayModule],
})
export class PagosModule {}
