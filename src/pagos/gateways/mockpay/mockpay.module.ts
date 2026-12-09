import { Module } from '@nestjs/common';
import { MockpayService } from './mockpay.service.js';

@Module({
  providers: [MockpayService],
  exports: [MockpayService],
})
export class MockpayModule {}
