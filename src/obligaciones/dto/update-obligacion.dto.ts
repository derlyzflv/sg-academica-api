import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { CreateObligacionDto } from './create-obligacion.dto.js';
import { EstadoObligacion } from '../../generated/prisma/enums.js';

export class UpdateObligacionDto extends PartialType(CreateObligacionDto) {
  @ApiPropertyOptional({
    enum: EstadoObligacion,
    example: EstadoObligacion.PENDIENTE,
  })
  @IsOptional()
  @IsEnum(EstadoObligacion)
  estado?: EstadoObligacion;
}
