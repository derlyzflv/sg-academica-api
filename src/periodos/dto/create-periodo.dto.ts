import { ApiProperty } from '@nestjs/swagger';
import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsPositive,
  IsString,
  Matches,
} from 'class-validator';

export class CreatePeriodoDto {
  @ApiProperty({ example: '2026-I', description: 'Nombre del periodo académico' })
  @IsString()
  @IsNotEmpty()
  nombre: string;

  @ApiProperty({
    example: '2026-03-01',
    description: 'Fecha de inicio en formato YYYY-MM-DD',
  })
  @IsDateString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'fecha_inicio debe tener el formato YYYY-MM-DD',
  })
  fecha_inicio: string;

  @ApiProperty({
    example: '2026-07-15',
    description: 'Fecha de fin en formato YYYY-MM-DD',
  })
  @IsDateString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'fecha_fin debe tener el formato YYYY-MM-DD',
  })
  fecha_fin: string;

  @ApiProperty({ example: 22, description: 'Límite máximo de créditos del periodo' })
  @IsInt()
  @IsPositive()
  limite_creditos: number;
}
