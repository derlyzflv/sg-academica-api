import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsUrl } from 'class-validator';

export class CreateEntregaDto {
  @ApiPropertyOptional({
    example: 'Adjunto mi solución de los ejercicios 1 al 10.',
    description:
      'Respuesta en texto (obligatorio enviar contenido_texto o archivo_url, al menos uno)',
  })
  @IsOptional()
  @IsString()
  contenido_texto?: string;

  @ApiPropertyOptional({
    example: 'https://drive.google.com/file/d/ejemplo/view',
    description:
      'Enlace al archivo entregado (obligatorio enviar contenido_texto o archivo_url, al menos uno)',
  })
  @IsOptional()
  @IsUrl()
  archivo_url?: string;
}
