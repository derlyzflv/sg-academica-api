import { ApiProperty } from '@nestjs/swagger';
import { IsIn } from 'class-validator';
import { EstadoValidacionPago } from '../../generated/prisma/enums.js';

const ESTADOS_RESOLUCION = [
  EstadoValidacionPago.APROBADO,
  EstadoValidacionPago.RECHAZADO,
] as const;

export class ValidarPagoDto {
  @ApiProperty({
    enum: ESTADOS_RESOLUCION,
    example: EstadoValidacionPago.APROBADO,
    description: 'Resultado de la validación del pago (APROBADO o RECHAZADO)',
  })
  @IsIn(ESTADOS_RESOLUCION, {
    message: 'estado_validacion debe ser APROBADO o RECHAZADO',
  })
  estado_validacion: EstadoValidacionPago;
}
