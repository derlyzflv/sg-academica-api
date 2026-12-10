import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiExcludeController,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { InscripcionesService } from './inscripciones.service.js';
import { CreateInscripcioneDto } from './dto/create-inscripcione.dto.js';
import { EstadoInscripcion, Rol } from '../generated/prisma/enums.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

// @ApiExcludeController()
@ApiTags('inscripciones')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('inscripciones')
export class InscripcionesController {
  constructor(private readonly inscripcionesService: InscripcionesService) { }

  @Roles('ESTUDIANTE', 'RECEPCIONISTA', 'ADMINISTRADOR')
  @ApiOperation({
    summary:
      '[ESTUDIANTE, RECEPCIONISTA, ADMINISTRADOR] Inscribe un estudiante a un grupo (valida materia repetida, créditos, cupo y traslape)',
  })
  @Post()
  @HttpCode(201)
  create(
    @Body() createInscripcioneDto: CreateInscripcioneDto,
    @Req() req: { user: { id: number; rol: Rol } },
  ) {
    return this.inscripcionesService.create(createInscripcioneDto, req.user);
  }
  /*
    @Roles('ESTUDIANTE', 'RECEPCIONISTA', 'ADMINISTRADOR')
    @ApiOperation({ summary: '[ESTUDIANTE, RECEPCIONISTA, ADMINISTRADOR] Lista inscripciones' })
    @ApiQuery({ name: 'id_estudiante', required: false, type: Number })
    @ApiQuery({ name: 'id_grupo', required: false, type: Number })
    @ApiQuery({ name: 'id_periodo', required: false, type: Number })
    @ApiQuery({ name: 'estado', required: false, enum: EstadoInscripcion })
    @Get()
    @HttpCode(200)
    findAll(
      @Req() req: { user: { id: number; rol: Rol } },
      @Query('id_estudiante') id_estudiante?: string,
      @Query('id_grupo') id_grupo?: string,
      @Query('id_periodo') id_periodo?: string,
      @Query('estado') estado?: EstadoInscripcion,
    ) {
      return this.inscripcionesService.findAll(req.user, {
        id_estudiante: id_estudiante ? Number(id_estudiante) : undefined,
        id_grupo: id_grupo ? Number(id_grupo) : undefined,
        id_periodo: id_periodo ? Number(id_periodo) : undefined,
        estado,
      });
    }
  
    @Roles('ESTUDIANTE', 'RECEPCIONISTA', 'ADMINISTRADOR')
    @ApiOperation({ summary: '[ESTUDIANTE, RECEPCIONISTA, ADMINISTRADOR] Obtiene una inscripción por su ID' })
    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
      return this.inscripcionesService.findOne(id);
    }
  
    @Roles('RECEPCIONISTA', 'ADMINISTRADOR')
    @ApiOperation({
      summary:
        '[RECEPCIONISTA, ADMINISTRADOR] Anula una inscripción ACTIVA (libera cupo, créditos, horario y anula obligaciones pendientes)',
    })
    @Patch(':id/anular')
    anular(@Param('id', ParseIntPipe) id: number) {
      return this.inscripcionesService.anular(id);
    }*/
}
