import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString, Max, Min } from 'class-validator';

export class CalificarEntregaDto {
  @ApiProperty({
    example: 18,
    minimum: 0,
    maximum: 20,
    description: 'Nota numérica de la entrega (escala de 0 a 20)',
  })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(20)
  calificacion: number;

  @ApiPropertyOptional({
    example: 'Buen trabajo, ejercicios bien sustentados.',
    description: 'Retroalimentación opcional del docente para el estudiante',
  })
  @IsOptional()
  @IsString()
  comentario_docente?: string;
}
