import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsInt, IsPositive, Matches } from 'class-validator';
import { DiaSemana } from '../../generated/prisma/enums.js';

export class CreateHorarioDto {
  @ApiProperty({ example: 1, description: 'ID del grupo' })
  @IsInt()
  @IsPositive()
  id_grupo: number;

  @ApiProperty({ enum: DiaSemana, example: DiaSemana.LUNES })
  @IsEnum(DiaSemana)
  dia_semana: DiaSemana;

  @ApiProperty({
    example: '08:00',
    description: 'Hora de inicio en formato HH:mm (24h)',
  })
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, {
    message: 'hora_inicio debe tener el formato HH:mm (ej. 08:00)',
  })
  hora_inicio: string;

  @ApiProperty({
    example: '10:00',
    description: 'Hora de fin en formato HH:mm (24h)',
  })
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, {
    message: 'hora_fin debe tener el formato HH:mm (ej. 10:00)',
  })
  hora_fin: string;
}
