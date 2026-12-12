import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
} from 'class-validator';

export class UpdateDocenteDto {
  @ApiPropertyOptional({
    example: 'Matemáticas',
    description: 'Especialidad del docente',
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  especialidad?: string;

  @ApiPropertyOptional({
    example: '2026-03-01',
    description: 'Fecha de contratación en formato YYYY-MM-DD',
  })
  @IsOptional()
  @IsDateString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'fecha_contratacion debe tener el formato YYYY-MM-DD',
  })
  fecha_contratacion?: string;
}
