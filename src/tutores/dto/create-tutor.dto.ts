import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateTutorDto {
  @ApiProperty({ example: 'María Pérez', description: 'Nombre completo del tutor' })
  @IsString()
  @IsNotEmpty()
  nombre_completo: string;
}
