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
import { EntregasService } from './entregas.service.js';
import { CreateEntregaDto } from './dto/create-entrega.dto.js';
import { CalificarEntregaDto } from './dto/calificar-entrega.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { Rol } from '../generated/prisma/enums.js';

@ApiTags('entregas')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller()
export class EntregasController {
  constructor(private readonly entregasService: EntregasService) {}

  @Roles('ESTUDIANTE')
  @ApiOperation({ summary: '[ESTUDIANTE] Sube su entrega para una tarea' })
  @ApiParam({
    name: 'idTarea',
    type: Number,
    description:
      'ID de la tarea (proviene de GET /grupos/:idGrupo/tareas, NO es el ID de la entrega)',
  })
  @Post('tareas/:idTarea/entregas')
  @HttpCode(201)
  create(
    @Param('idTarea', ParseIntPipe) idTarea: number,
    @Body() createEntregaDto: CreateEntregaDto,
    @Req() req: { user: { id: number; rol: Rol } },
  ) {
    return this.entregasService.create(idTarea, createEntregaDto, req.user.id);
  }

  @Roles('ESTUDIANTE')
  @ApiOperation({
    summary: '[ESTUDIANTE] Consulta su entrega y calificación en una tarea',
  })
  @ApiParam({
    name: 'idTarea',
    type: Number,
    description:
      'ID de la tarea (proviene de GET /grupos/:idGrupo/tareas, NO es el ID de la entrega)',
  })
  @Get('tareas/:idTarea/mi-entrega')
  @HttpCode(200)
  findMiEntrega(
    @Param('idTarea', ParseIntPipe) idTarea: number,
    @Req() req: { user: { id: number; rol: Rol } },
  ) {
    return this.entregasService.findMiEntrega(idTarea, req.user.id);
  }

  @Roles('DOCENTE')
  @ApiOperation({
    summary: '[DOCENTE] Lista las entregas de una tarea de su grupo',
  })
  @ApiParam({
    name: 'idTarea',
    type: Number,
    description:
      'ID de la tarea (proviene de GET /grupos/:idGrupo/tareas, NO es el ID de la entrega)',
  })
  @Get('tareas/:idTarea/entregas')
  @HttpCode(200)
  findByTarea(
    @Param('idTarea', ParseIntPipe) idTarea: number,
    @Req() req: { user: { id: number; rol: Rol } },
  ) {
    return this.entregasService.findByTarea(idTarea, req.user.id);
  }

  @Roles('DOCENTE')
  @ApiOperation({ summary: '[DOCENTE] Califica una entrega (0 a 20)' })
  @ApiParam({
    name: 'id',
    type: Number,
    description:
      'ID de la entrega a calificar (proviene de GET /tareas/:idTarea/entregas)',
  })
  @Patch('entregas/:id/calificar')
  calificar(
    @Param('id', ParseIntPipe) id: number,
    @Body() calificarEntregaDto: CalificarEntregaDto,
    @Req() req: { user: { id: number; rol: Rol } },
  ) {
    return this.entregasService.calificar(id, calificarEntregaDto, req.user.id);
  }
}
