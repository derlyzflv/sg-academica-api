import { ApiProperty } from '@nestjs/swagger';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsString,
} from 'class-validator';

export class CreateMateriaDto {
  @ApiProperty({ example: 'Cálculo I', description: 'Nombre de la materia' })
  @IsString()
  @IsNotEmpty()
  nombre: string;

  @ApiProperty({
    enum: [3, 4],
    example: 4,
    description: 'Número de créditos permitidos (3 o 4)',
  })
  @IsInt()
  @IsIn([3, 4], { message: 'creditos debe ser 3 o 4' })
  creditos: number;

  @ApiProperty({ example: 150.0, description: 'Costo de inscripción' })
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  costo_inscripcion: number;

  @ApiProperty({ example: 350.0, description: 'Costo de mensualidad' })
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  costo_mensualidad: number;
}
