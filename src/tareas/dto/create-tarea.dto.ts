import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsDateString, IsNotEmpty, IsString } from 'class-validator';

export class CreateTareaDto {
  @ApiProperty({
    example: 'Práctica 1: Derivadas',
    description: 'Título de la tarea académica',
  })
  @IsString()
  @IsNotEmpty()
  titulo: string;

  @ApiProperty({
    example: 'Resolver los ejercicios 1 al 10 de la guía en PDF.',
    description: 'Instrucciones detalladas para el estudiante',
  })
  @IsString()
  @IsNotEmpty()
  instrucciones: string;

  @ApiProperty({
    example: '2026-12-23 12:00',
    description: 'Fecha y hora límite posterior a la actual (ej. 2026-12-23 12:00)',
  })
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().replace(' ', 'T') : value,
  )
  @IsDateString()
  fecha_limite: string;
}
