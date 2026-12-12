import { Module } from '@nestjs/common';
import { HorariosService } from './horarios.service.js';

@Module({
  providers: [HorariosService],
  exports: [HorariosService],
})
export class HorariosModule {}
