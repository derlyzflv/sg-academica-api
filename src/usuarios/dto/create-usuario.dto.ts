import { Rol, EstadoUsuario } from "../../generated/prisma/enums.js"
import { IsDateString, IsEmail, IsNotEmpty, IsString, IsOptional, IsEnum, MinLength, IsNumber } from 'class-validator'
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'

export class CreateUsuarioDto {

    @ApiProperty({ enum: Rol, example: Rol.RECEPCIONISTA })
    @IsEnum(Rol)
    rol: Rol

    @ApiProperty({ example: 'alex@sgaf.com' })
    @IsEmail()
    email!: string
    @ApiProperty({ example: 'pass1234', minLength: 6 })
    @IsString()
    @MinLength(6)
    password: string

    @ApiProperty({ example: 'Alex' })
    @IsString()
    @IsNotEmpty()
    nombre_completo: string

    @ApiPropertyOptional({ enum: EstadoUsuario, example: EstadoUsuario.ACTIVO })
    @IsOptional()
    @IsEnum(EstadoUsuario)
    estado_operativo?: EstadoUsuario
}