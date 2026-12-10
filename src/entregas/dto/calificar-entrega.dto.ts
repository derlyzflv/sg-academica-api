import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString, Max, Min } from 'class-validator';

export class CalificarEntregaDto {
  @ApiProperty({ example: 18, minimum: 0, maximum: 20 })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(20)
  calificacion: number;

  @ApiPropertyOptional({ example: 'Buen trabajo, ejercicios bien sustentados.' })
  @IsOptional()
  @IsString()
  comentario_docente?: string;
}
