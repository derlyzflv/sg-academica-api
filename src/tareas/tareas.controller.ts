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
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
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
  @ApiOperation({ summary: '[DOCENTE] Publica una tarea en un grupo' })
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
  @ApiOperation({ summary: '[DOCENTE, ESTUDIANTE] Lista las tareas de un grupo' })
  @Get('grupos/:idGrupo/tareas')
  @HttpCode(200)
  findByGrupo(
    @Param('idGrupo', ParseIntPipe) idGrupo: number,
    @Req() req: { user: { id: number; rol: Rol } },
  ) {
    return this.tareasService.findByGrupo(idGrupo, req.user);
  }

  @Roles('DOCENTE')
  @ApiOperation({ summary: '[DOCENTE] Edita una tarea (título, instrucciones, puntaje o fecha límite)' })
  @Patch('tareas/:id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateTareaDto: UpdateTareaDto,
    @Req() req: { user: { id: number; rol: Rol } },
  ) {
    return this.tareasService.update(id, updateTareaDto, req.user.id);
  }
}
