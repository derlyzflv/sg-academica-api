import { ApiPropertyOptional, OmitType, PartialType } from '@nestjs/swagger';
import { IsInt, IsOptional, IsPositive } from 'class-validator';
import { CreateEstudianteDto } from './create-estudiante.dto.js';

export class UpdateEstudianteDto extends PartialType(
  OmitType(CreateEstudianteDto, ['id', 'codigo_matricula', 'tutor'] as const),
) {
  @ApiPropertyOptional({ example: 1, description: 'ID de un tutor existente' })
  @IsOptional()
  @IsInt()
  @IsPositive()
  id_tutor?: number;
}
