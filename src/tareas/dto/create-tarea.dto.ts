import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsNotEmpty, IsString } from 'class-validator';

export class CreateTareaDto {
  @ApiProperty({ example: 'Práctica 1: Derivadas' })
  @IsString()
  @IsNotEmpty()
  titulo: string;

  @ApiProperty({ example: 'Resolver los ejercicios 1 al 10 de la guía en PDF.' })
  @IsString()
  @IsNotEmpty()
  instrucciones: string;

  @ApiProperty({ example: '2026-12-20T23:59:59.000Z' })
  @IsDateString()
  fecha_limite: string;
}
