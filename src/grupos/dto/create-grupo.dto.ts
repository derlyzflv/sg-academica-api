import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsPositive,
  IsString,
  ValidateNested,
} from 'class-validator';
import { HorarioBloqueDto } from '../../horarios/dto/horario-bloque.dto.js';

export class CreateGrupoDto {
  @ApiProperty({ example: 1, description: 'ID de la materia' })
  @IsInt()
  @IsPositive()
  id_materia: number;

  @ApiProperty({ example: 2, description: 'ID del periodo académico' })
  @IsInt()
  @IsPositive()
  id_periodo: number;

  @ApiProperty({ example: 4, description: 'ID del docente asignado' })
  @IsInt()
  @IsPositive()
  id_docente: number;

  @ApiProperty({ example: 'MAT-A', description: 'Código del grupo' })
  @IsString()
  @IsNotEmpty()
  codigo: string;

  @ApiProperty({ example: '101', description: 'Aula asignada al grupo' })
  @IsString()
  @IsNotEmpty()
  aula: string;

  @ApiProperty({ example: 30, description: 'Cupo máximo de estudiantes' })
  @IsInt()
  @IsPositive()
  cupo_maximo: number;

  @ApiPropertyOptional({
    type: [HorarioBloqueDto],
    description: 'Bloques de horario iniciales del grupo (opcional)',
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => HorarioBloqueDto)
  horarios?: HorarioBloqueDto[];
}
