import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsOptional,
  IsString,
  Length,
  ValidateNested,
} from 'class-validator';
import { CreatePostulanteDto } from './create-postulante.dto.js';
import { DatosPagoDto } from '../../pagos/dto/datos-pago.dto.js';

export class CreatePostulantePasarelaDto extends CreatePostulanteDto {
  @ApiPropertyOptional({
    example: 'USD',
    description: 'Moneda ISO 4217 (3 letras). Por defecto USD',
  })
  @IsOptional()
  @IsString()
  @Length(3, 3)
  currency?: string;

  @ApiProperty({
    type: DatosPagoDto,
    description: 'Datos de tarjeta para procesar en MockPay Gateway',
  })
  @ValidateNested()
  @Type(() => DatosPagoDto)
  datos_pago: DatosPagoDto;
}
