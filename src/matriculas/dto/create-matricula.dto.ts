import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsPositive } from 'class-validator';

export class CreateMatriculaDto {
  @ApiProperty({ example: 1, description: 'ID del estudiante' })
  @IsInt()
  @IsPositive()
  id_estudiante: number;

  @ApiProperty({ example: 1, description: 'ID del periodo académico' })
  @IsInt()
  @IsPositive()
  id_periodo: number;
}
