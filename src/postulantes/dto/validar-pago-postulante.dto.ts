import { OmitType } from '@nestjs/swagger';
import { ValidarPagoDto } from '../../pagos/dto/validar-pago.dto.js';

export class ValidarPagoPostulanteDto extends OmitType(ValidarPagoDto, [
  'id_validado_por',
] as const) {}
