import { ApiProperty } from '@nestjs/swagger';
import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsPositive,
  IsString,
  Matches,
} from 'class-validator';

export class CreateDocenteDto {
  @ApiProperty({ example: 1, description: 'ID del usuario asociado al docente' })
  @IsInt()
  @IsPositive()
  id: number;

  @ApiProperty({ example: 'Matemáticas', description: 'Especialidad del docente' })
  @IsString()
  @IsNotEmpty()
  especialidad: string;

  @ApiProperty({
    example: '2026-03-01',
    description: 'Fecha de contratación en formato YYYY-MM-DD',
  })
  @IsDateString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'fecha_contratacion debe tener el formato YYYY-MM-DD',
  })
  fecha_contratacion: string;
}
