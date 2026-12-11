import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { TareasService } from './tareas.service.js';
import { CreateTareaDto } from './dto/create-tarea.dto.js';
import { UpdateTareaDto } from './dto/update-tarea.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { Rol } from '../generated/prisma/enums.js';

@ApiTags('tareas')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller()
export class TareasController {
  constructor(private readonly tareasService: TareasService) { }

  @Roles('DOCENTE')
  @ApiOperation({
    summary: '[DOCENTE] Publica una nueva tarea en un grupo que tiene asignado',
  })
  @ApiParam({
    name: 'idGrupo',
    type: Number,
    description:
      'ID del grupo académico (proviene de GET /grupos/mis-grupos, NO es el ID de la tarea)',
  })
  @Post('grupos/:idGrupo/tareas')
  @HttpCode(201)
  create(
    @Param('idGrupo', ParseIntPipe) idGrupo: number,
    @Body() createTareaDto: CreateTareaDto,
    @Req() req: { user: { id: number; rol: Rol } },
  ) {
    return this.tareasService.create(idGrupo, createTareaDto, req.user.id);
  }

  @Roles('DOCENTE', 'ESTUDIANTE')
  @ApiOperation({
    summary:
      '[DOCENTE, ESTUDIANTE] Lista las tareas de un grupo (solo docente encargado o estudiante inscrito activo)',
  })
  @ApiParam({
    name: 'idGrupo',
    type: Number,
    description:
      'ID del grupo académico (proviene de GET /grupos/mis-grupos, NO es el ID de la tarea)',
  })
  @Get('grupos/:idGrupo/tareas')
  @HttpCode(200)
  findByGrupo(
    @Param('idGrupo', ParseIntPipe) idGrupo: number,
    @Req() req: { user: { id: number; rol: Rol } },
  ) {
    return this.tareasService.findByGrupo(idGrupo, req.user);
  }

  @Roles('DOCENTE')
  @ApiOperation({
    summary: '[DOCENTE] Edita una tarea propia (título, instrucciones o fecha límite)',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'ID de la tarea a editar (proviene de GET /grupos/:idGrupo/tareas)',
  })
  @Patch('tareas/:id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateTareaDto: UpdateTareaDto,
    @Req() req: { user: { id: number; rol: Rol } },
  ) {
    return this.tareasService.update(id, updateTareaDto, req.user.id);
  }
}
