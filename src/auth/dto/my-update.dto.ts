import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

export class MyUpdateDto {
  @ApiPropertyOptional({ example: 'Carlos Pérez' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  nombre_completo?: string;

  @ApiPropertyOptional({ example: 'carlos@sgaf.com' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({ example: 'nuevaPass123', minLength: 6 })
  @IsOptional()
  @IsString()
  @MinLength(6)
  password?: string;

  @ApiPropertyOptional({
    example: 'María Gómez',
    description: 'Nombre del tutor (solo aplica si el usuario conectado es ESTUDIANTE)',
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  nombre_tutor?: string;

  @ApiPropertyOptional({
    example: 'Física Aplicada',
    description: 'Especialidad (solo aplica si el usuario conectado es DOCENTE)',
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  especialidad?: string;
}
