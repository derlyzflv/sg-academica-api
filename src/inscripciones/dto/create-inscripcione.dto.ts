import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, IsPositive } from 'class-validator';

export class CreateInscripcioneDto {
  @ApiProperty({ example: 1, description: 'ID del grupo al que se inscribe' })
  @IsInt()
  @IsPositive()
  id_grupo: number;

  @ApiPropertyOptional({
    example: 3,
    description:
      'ID del estudiante (requerido si inscribe RECEPCIONISTA/ADMINISTRADOR; si inscribe ESTUDIANTE se toma del JWT)',
  })
  @IsOptional()
  @IsInt()
  @IsPositive()
  id_estudiante?: number;
}
