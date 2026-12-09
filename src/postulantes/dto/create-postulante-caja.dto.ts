import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString } from 'class-validator';
import { CreatePostulanteDto } from './create-postulante.dto.js';
import { MetodoPago } from '../../generated/prisma/enums.js';

export class CreatePostulanteCajaDto extends CreatePostulanteDto {
  @ApiPropertyOptional({
    enum: [MetodoPago.EFECTIVO, MetodoPago.TRANSFERENCIA],
    example: MetodoPago.EFECTIVO,
    description: 'Método de pago en caja (por defecto EFECTIVO)',
  })
  @IsOptional()
  @IsIn([MetodoPago.EFECTIVO, MetodoPago.TRANSFERENCIA])
  metodo_pago?: MetodoPago;

  @ApiPropertyOptional({
    example: 'REC-000123',
    description: 'Número de recibo o referencia del pago en caja',
  })
  @IsOptional()
  @IsString()
  referencia?: string;
}
