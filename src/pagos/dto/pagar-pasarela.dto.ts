import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsPositive, IsString, ValidateNested } from 'class-validator';
import { DatosPagoDto } from './datos-pago.dto.js';

export class PagarPasarelaDto {
  @ApiProperty({ example: 1, description: 'ID de la obligación a pagar' })
  @IsInt()
  @IsPositive()
  id_obligacion: number;

  @ApiPropertyOptional({ example: 'USD', default: 'USD' })
  @IsOptional()
  @IsString()
  currency?: string;

  @ApiProperty({ type: DatosPagoDto })
  @ValidateNested()
  @Type(() => DatosPagoDto)
  datos_pago: DatosPagoDto;
}
