import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsInt, IsPositive } from 'class-validator';
import { EstadoValidacionPago } from '../../generated/prisma/enums.js';

export class ValidarPagoDto {
  @ApiProperty({
    example: 1,
    description: 'ID del usuario (recepcionista/administrador) que valida el pago',
  })
  @IsInt()
  @IsPositive()
  id_validado_por: number;

  @ApiProperty({
    enum: EstadoValidacionPago,
    example: EstadoValidacionPago.APROBADO,
  })
  @IsEnum(EstadoValidacionPago)
  estado_validacion: EstadoValidacionPago;
}
