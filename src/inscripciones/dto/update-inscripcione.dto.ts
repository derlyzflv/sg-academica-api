import { PartialType } from '@nestjs/swagger';
import { CreateInscripcioneDto } from './create-inscripcione.dto.js';

export class UpdateInscripcioneDto extends PartialType(CreateInscripcioneDto) {}
