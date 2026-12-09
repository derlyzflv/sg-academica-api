import { OmitType, PartialType } from '@nestjs/swagger';
import { CreateDocenteDto } from './create-docente.dto.js';

export class UpdateDocenteDto extends PartialType(
  OmitType(CreateDocenteDto, ['id'] as const),
) {}
