import { Controller, Get, HttpCode, Query, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { EstudiantesService } from './estudiantes.service.js';
import { EstadoUsuario } from '../generated/prisma/enums.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

@ApiTags('estudiantes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('estudiantes')
export class EstudiantesController {
  constructor(private readonly estudiantesService: EstudiantesService) { }

  @Roles('ADMINISTRADOR', 'RECEPCIONISTA')
  @ApiOperation({
    summary: '[ADMINISTRADOR, RECEPCIONISTA] Lista estudiantes con filtros',
  })
  @ApiQuery({
    name: 'estado_operativo',
    required: false,
    enum: EstadoUsuario,
    description: 'Filtrar por estado operativo del estudiante',
  })
  @ApiQuery({
    name: 'search',
    required: false,
    type: String,
    description: 'Buscar por nombre, email, código de matrícula o tutor',
  })
  @Get()
  @HttpCode(200)
  findAll(
    @Query('estado_operativo') estado_operativo?: EstadoUsuario,
    @Query('search') search?: string,
  ) {
    return this.estudiantesService.findAll({ estado_operativo, search });
  }
}
