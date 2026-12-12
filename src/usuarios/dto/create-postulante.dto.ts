import { PickType } from '@nestjs/swagger';
import { CreateUsuarioDto } from './create-usuario.dto.js';

export class CreatePostulanteDto extends PickType(CreateUsuarioDto, [
  'email',
  'password',
  'nombre_completo',
] as const) {}
