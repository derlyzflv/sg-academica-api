import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { GruposService } from './grupos.service.js';
import { CreateGrupoDto } from './dto/create-grupo.dto.js';
import { UpdateGrupoDto } from './dto/update-grupo.dto.js';
import { HorariosService } from '../horarios/horarios.service.js';
import { HorarioBloqueDto } from '../horarios/dto/horario-bloque.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

@ApiTags('grupos')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('grupos')
export class GruposController {
  constructor(
    private readonly gruposService: GruposService,
    private readonly horariosService: HorariosService,
  ) {}

  @Roles('ADMINISTRADOR')
  @ApiOperation({
    summary: 'Crea un nuevo grupo (opcionalmente con sus bloques de horario)',
  })
  @Post()
  @HttpCode(201)
  create(@Body() createGrupoDto: CreateGrupoDto) {
    return this.gruposService.create(createGrupoDto);
  }

  @Roles('ADMINISTRADOR')
  @ApiOperation({ summary: 'Agrega un bloque de horario a un grupo existente' })
  @Post(':id/horarios')
  @HttpCode(201)
  addHorario(
    @Param('id', ParseIntPipe) id: number,
    @Body() bloqueDto: HorarioBloqueDto,
  ) {
    return this.horariosService.create({
      ...bloqueDto,
      id_grupo: id,
    });
  }

  @Roles('ADMINISTRADOR', 'RECEPCIONISTA', 'DOCENTE', 'ESTUDIANTE')
  @ApiOperation({ summary: 'Lista los grupos con sus horarios y cupos' })
  @ApiQuery({ name: 'id_periodo', required: false, type: Number })
  @ApiQuery({ name: 'id_materia', required: false, type: Number })
  @ApiQuery({ name: 'id_docente', required: false, type: Number })
  @Get()
  @HttpCode(200)
  findAll(
    @Query('id_periodo') id_periodo?: string,
    @Query('id_materia') id_materia?: string,
    @Query('id_docente') id_docente?: string,
  ) {
    return this.gruposService.findAll({
      id_periodo: id_periodo ? Number(id_periodo) : undefined,
      id_materia: id_materia ? Number(id_materia) : undefined,
      id_docente: id_docente ? Number(id_docente) : undefined,
    });
  }

  @Roles('ADMINISTRADOR', 'RECEPCIONISTA', 'DOCENTE', 'ESTUDIANTE')
  @ApiOperation({ summary: 'Obtiene un grupo por su ID' })
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.gruposService.findOne(id);
  }

  @Roles('ADMINISTRADOR')
  @ApiOperation({ summary: 'Actualiza un grupo' })
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateGrupoDto: UpdateGrupoDto,
  ) {
    return this.gruposService.update(id, updateGrupoDto);
  }

  @Roles('ADMINISTRADOR')
  @ApiOperation({ summary: 'Elimina un grupo (si no tiene inscripciones)' })
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.gruposService.remove(id);
  }
}
