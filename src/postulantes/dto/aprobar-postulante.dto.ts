import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsPositive } from 'class-validator';

export class AprobarPostulanteDto {
  @ApiProperty({
    example: 1,
    description: 'ID del recepcionista o administrador que aprueba al postulante',
  })
  @IsInt()
  @IsPositive()
  id_aprobado_por: number;
}
