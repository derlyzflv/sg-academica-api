import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsString,
  Matches,
  MinLength,
  ValidateIf,
} from 'class-validator';
import { Rol } from '../../generated/prisma/enums.js';

const ROLES_PERMITIDOS = [
  Rol.ADMINISTRADOR,
  Rol.RECEPCIONISTA,
  Rol.DOCENTE,
] as const;

export class RegisterDto {
  @ApiProperty({ example: 'docente@sgaf.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'pass1234', minLength: 6 })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty({ example: 'María López' })
  @IsString()
  @IsNotEmpty()
  nombre_completo: string;

  @ApiProperty({
    enum: ROLES_PERMITIDOS,
    example: Rol.DOCENTE,
    description: 'Rol del usuario (ADMINISTRADOR, RECEPCIONISTA o DOCENTE)',
  })
  @IsIn(ROLES_PERMITIDOS, {
    message: 'rol debe ser ADMINISTRADOR, RECEPCIONISTA o DOCENTE',
  })
  rol: Rol;

  @ApiPropertyOptional({
    example: 'Matemáticas',
    description: 'Especialidad (obligatorio cuando rol es DOCENTE)',
  })
  @ValidateIf((o: RegisterDto) => o.rol === Rol.DOCENTE)
  @IsString()
  @IsNotEmpty()
  especialidad?: string;

  @ApiPropertyOptional({
    example: '2026-03-01',
    description:
      'Fecha de contratación YYYY-MM-DD (obligatorio cuando rol es DOCENTE)',
  })
  @ValidateIf((o: RegisterDto) => o.rol === Rol.DOCENTE)
  @IsDateString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'fecha_contratacion debe tener el formato YYYY-MM-DD',
  })
  fecha_contratacion?: string;
}
