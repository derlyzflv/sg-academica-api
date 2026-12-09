import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Matches,
} from 'class-validator';
import { ConceptoObligacion } from '../../generated/prisma/enums.js';

export class CreateObligacionDto {
  @ApiProperty({ example: 3, description: 'ID del estudiante' })
  @IsInt()
  @IsPositive()
  id_estudiante: number;

  @ApiProperty({
    enum: ConceptoObligacion,
    example: ConceptoObligacion.MATRICULA,
  })
  @IsEnum(ConceptoObligacion)
  concepto: ConceptoObligacion;

  @ApiProperty({
    example: 'Matricula 2026-I',
    description: 'Descripción de la obligación',
  })
  @IsString()
  @IsNotEmpty()
  descripcion: string;

  @ApiProperty({ example: 350.0, description: 'Monto a pagar' })
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  monto: number;

  @ApiPropertyOptional({
    example: '2026-03-01',
    description: 'Fecha de emisión en formato YYYY-MM-DD (opcional, por defecto hoy)',
  })
  @IsOptional()
  @IsDateString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'fecha_emision debe tener el formato YYYY-MM-DD',
  })
  fecha_emision?: string;

  @ApiProperty({
    example: '2026-03-15',
    description: 'Fecha de vencimiento en formato YYYY-MM-DD',
  })
  @IsDateString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'fecha_vencimiento debe tener el formato YYYY-MM-DD',
  })
  fecha_vencimiento: string;
}
