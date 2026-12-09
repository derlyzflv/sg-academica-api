import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
} from 'class-validator';
import { MetodoPago } from '../../generated/prisma/enums.js';

export class CreatePagoDto {
  @ApiProperty({ example: 1, description: 'ID de la obligación a pagar' })
  @IsInt()
  @IsPositive()
  id_obligacion: number;

  @ApiProperty({ example: 350.0, description: 'Monto pagado' })
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  monto: number;

  @ApiProperty({
    enum: MetodoPago,
    example: MetodoPago.PASARELA,
  })
  @IsEnum(MetodoPago)
  metodo_pago: MetodoPago;

  @ApiPropertyOptional({
    example: 'OP-987654321',
    description: 'Número de operación o referencia del pago',
  })
  @IsOptional()
  @IsString()
  referencia?: string;
}
