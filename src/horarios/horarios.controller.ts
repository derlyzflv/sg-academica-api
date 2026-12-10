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
  ApiExcludeController,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { HorariosService } from './horarios.service.js';
import { CreateHorarioDto } from './dto/create-horario.dto.js';
import { UpdateHorarioDto } from './dto/update-horario.dto.js';
import { DiaSemana } from '../generated/prisma/enums.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
@ApiExcludeController()
@ApiTags('horarios')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('horarios')
export class HorariosController {
  constructor(private readonly horariosService: HorariosService) { }

  @Roles('ADMINISTRADOR')
  @ApiOperation({ summary: '[ADMINISTRADOR] Crea un nuevo horario para un grupo' })
  @Post()
  @HttpCode(201)
  create(@Body() createHorarioDto: CreateHorarioDto) {
    return this.horariosService.create(createHorarioDto);
  }

  @Roles('ADMINISTRADOR')
  @ApiOperation({ summary: '[ADMINISTRADOR] Lista los horarios (filtrable por grupo y día)' })
  @ApiQuery({
    name: 'id_grupo',
    required: false,
    type: Number,
    description: 'Filtrar por ID de grupo',
  })
  @ApiQuery({
    name: 'dia_semana',
    required: false,
    enum: DiaSemana,
    description: 'Filtrar por día de la semana',
  })
  @Get()
  @HttpCode(200)
  findAll(
    @Query('id_grupo') id_grupo?: string,
    @Query('dia_semana') dia_semana?: DiaSemana,
  ) {
    return this.horariosService.findAll(
      id_grupo ? Number(id_grupo) : undefined,
      dia_semana,
    );
  }

  @Roles('ADMINISTRADOR')
  @ApiOperation({ summary: '[ADMINISTRADOR] Obtiene un horario por su ID' })
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.horariosService.findOne(id);
  }

  @Roles('ADMINISTRADOR')
  @ApiOperation({ summary: '[ADMINISTRADOR] Actualiza un horario' })
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateHorarioDto: UpdateHorarioDto,
  ) {
    return this.horariosService.update(id, updateHorarioDto);
  }

  @Roles('ADMINISTRADOR')
  @ApiOperation({ summary: '[ADMINISTRADOR] Elimina un horario' })
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.horariosService.remove(id);
  }
}
