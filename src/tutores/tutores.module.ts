import { Module } from '@nestjs/common';
import { TutoresService } from './tutores.service.js';
import { TutoresController } from './tutores.controller.js';

@Module({
  controllers: [TutoresController],
  providers: [TutoresService],
  exports: [TutoresService],
})
export class TutoresModule {}
