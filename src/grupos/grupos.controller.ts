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
  Req,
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
import { UpdateHorarioDto } from '../horarios/dto/update-horario.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { Rol } from '../generated/prisma/enums.js';

@ApiTags('grupos')
@Controller('grupos')
export class GruposController {
  constructor(
    private readonly gruposService: GruposService,
    private readonly horariosService: HorariosService,
  ) { }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMINISTRADOR')
  @ApiOperation({
    summary: '[ADMINISTRADOR] Crea un nuevo grupo (opcionalmente con sus bloques de horario)',
  })
  @Post()
  @HttpCode(201)
  create(@Body() createGrupoDto: CreateGrupoDto) {
    return this.gruposService.create(createGrupoDto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMINISTRADOR')
  @ApiOperation({ summary: '[ADMINISTRADOR] Agrega un bloque de horario a un grupo existente' })
  @Post(':id/horarios')
  @HttpCode(201)
  addHorario(
    @Param('id', ParseIntPipe) id: number,
    @Body() bloqueDto: HorarioBloqueDto,
  ) {
    return this.horariosService.create({
      id_grupo: id,
      dia_semana: bloqueDto.dia_semana,
      hora_inicio: bloqueDto.hora_inicio,
      hora_fin: bloqueDto.hora_fin,
    });
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMINISTRADOR')
  @ApiOperation({
    summary: '[ADMINISTRADOR] Actualiza el día u horas de un bloque de horario',
  })
  @Patch('horarios/:idHorario')
  updateHorario(
    @Param('idHorario', ParseIntPipe) idHorario: number,
    @Body() updateHorarioDto: UpdateHorarioDto,
  ) {
    return this.horariosService.update(idHorario, updateHorarioDto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMINISTRADOR')
  @ApiOperation({
    summary: '[ADMINISTRADOR] Elimina un bloque de horario de un grupo',
  })
  @Delete('horarios/:idHorario')
  removeHorario(@Param('idHorario', ParseIntPipe) idHorario: number) {
    return this.horariosService.remove(idHorario);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('DOCENTE', 'ESTUDIANTE')
  @ApiOperation({
    summary: '[DOCENTE, ESTUDIANTE] Lista los grupos del usuario autenticado',
  })
  @ApiQuery({ name: 'id_periodo', required: false, type: Number })
  @Get('mis-grupos')
  @HttpCode(200)
  findMisGrupos(
    @Req() req: { user: { id: number; rol: Rol } },
    @Query('id_periodo') id_periodo?: string,
  ) {
    return this.gruposService.findMisGrupos(
      req.user,
      id_periodo ? Number(id_periodo) : undefined,
    );
  }

  @ApiOperation({
    summary: '[Público] Lista grupos disponibles (periodo activo y con cupo)',
  })
  @ApiQuery({ name: 'id_periodo', required: false, type: Number })
  @ApiQuery({ name: 'id_materia', required: false, type: Number })
  @Get('disponibles')
  @HttpCode(200)
  findDisponibles(
    @Query('id_periodo') id_periodo?: string,
    @Query('id_materia') id_materia?: string,
  ) {
    return this.gruposService.findDisponibles({
      id_periodo: id_periodo ? Number(id_periodo) : undefined,
      id_materia: id_materia ? Number(id_materia) : undefined,
    });
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMINISTRADOR', 'RECEPCIONISTA')
  @ApiOperation({
    summary: '[ADMINISTRADOR, RECEPCIONISTA] Lista todos los grupos con sus horarios y cupos',
  })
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

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('DOCENTE', 'RECEPCIONISTA', 'ADMINISTRADOR')
  @ApiOperation({
    summary: '[DOCENTE, RECEPCIONISTA, ADMINISTRADOR] Lista los estudiantes inscritos (ACTIVA) en un grupo',
  })
  @Get(':id/estudiantes')
  findEstudiantes(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: { user: { id: number; rol: Rol } },
  ) {
    return this.gruposService.findEstudiantes(id, req.user);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMINISTRADOR')
  @ApiOperation({ summary: '[ADMINISTRADOR] Actualiza aula, docente, código o cupo de un grupo' })
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateGrupoDto: UpdateGrupoDto,
  ) {
    return this.gruposService.update(id, updateGrupoDto);
  }
}
