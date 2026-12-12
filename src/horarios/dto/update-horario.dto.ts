import { PartialType } from '@nestjs/swagger';
import { HorarioBloqueDto } from './horario-bloque.dto.js';

export class UpdateHorarioDto extends PartialType(HorarioBloqueDto) {}
