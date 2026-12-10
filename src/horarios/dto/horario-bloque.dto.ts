import { OmitType } from '@nestjs/swagger';
import { CreateHorarioDto } from './create-horario.dto.js';

export class HorarioBloqueDto extends OmitType(CreateHorarioDto, [
  'id_grupo',
] as const) {}
