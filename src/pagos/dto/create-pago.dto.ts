import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
} from 'class-validator';
import { MetodoPago } from '../../generated/prisma/enums.js';

const METODOS_CAJA = [MetodoPago.EFECTIVO, MetodoPago.TRANSFERENCIA] as const;

export class CreatePagoDto {
  @ApiProperty({
    example: 1,
    description:
      'ID de la obligación a pagar (proviene de GET /obligaciones, NO es el ID del estudiante ni del pago)',
  })
  @IsInt()
  @IsPositive()
  id_obligacion: number;

  @ApiProperty({
    example: 350.0,
    description: 'Monto pagado (debe coincidir con el monto de la obligación)',
  })
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  monto: number;

  @ApiProperty({
    enum: METODOS_CAJA,
    example: MetodoPago.EFECTIVO,
    description: 'Método de pago manual en caja (EFECTIVO o TRANSFERENCIA)',
  })
  @IsIn(METODOS_CAJA, {
    message: 'metodo_pago en caja debe ser EFECTIVO o TRANSFERENCIA',
  })
  metodo_pago: MetodoPago;

  @ApiPropertyOptional({
    example: 'OP-987654321',
    description: 'Número de operación o referencia del recibo',
  })
  @IsOptional()
  @IsString()
  referencia?: string;
}
