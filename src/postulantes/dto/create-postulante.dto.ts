import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsEmail,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsString,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { CreateTutorDto } from '../../tutores/dto/create-tutor.dto.js';

export class CreatePostulanteDto {
  @ApiProperty({ example: 'postulante@gmail.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'pass1234', minLength: 6 })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty({ example: 'Lucía Gómez' })
  @IsString()
  @IsNotEmpty()
  nombre_completo: string;

  @ApiProperty({ type: CreateTutorDto, description: 'Datos del tutor' })
  @ValidateNested()
  @Type(() => CreateTutorDto)
  tutor: CreateTutorDto;

  @ApiProperty({ example: 350.0, description: 'Monto de la matrícula' })
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  monto: number;
}
