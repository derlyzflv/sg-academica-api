import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsUrl } from 'class-validator';

export class CreateEntregaDto {
  @ApiPropertyOptional({ example: 'Adjunto mi solución de los ejercicios 1 al 10.' })
  @IsOptional()
  @IsString()
  contenido_texto?: string;

  @ApiPropertyOptional({ example: 'https://drive.google.com/file/d/ejemplo/view' })
  @IsOptional()
  @IsUrl()
  archivo_url?: string;
}
