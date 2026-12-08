import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsPositive,
  Matches,
  ValidateNested,
} from 'class-validator';
import { CreateTutorDto } from '../../tutores/dto/create-tutor.dto.js';

export class CreateEstudianteDto {
  @ApiProperty({ example: 1, description: 'ID del usuario asociado al estudiante' })
  @IsInt()
  @IsPositive()
  id: number;

  @ApiPropertyOptional({
    example: 'EST-2026-0001',
    description: 'Código único de matrícula (se genera automáticamente si no se envía)',
  })
  @IsOptional()
  @Matches(/^EST-\d{4}-\d{4}$/)
  @IsNotEmpty()
  codigo_matricula?: string;

  @ApiProperty({ type: CreateTutorDto, description: 'Datos del tutor a registrar' })
  @ValidateNested()
  @Type(() => CreateTutorDto)
  tutor: CreateTutorDto;
}
