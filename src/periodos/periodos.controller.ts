import {
  Controller,
  Get,
  HttpCode,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { PeriodosService } from './periodos.service.js';
import { CreatePeriodoDto } from './dto/create-periodo.dto.js';
import { UpdatePeriodoDto } from './dto/update-periodo.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { UseGuards } from '@nestjs/common';

@ApiTags('periodos')
@Controller('periodos')
export class PeriodosController {
  constructor(private readonly periodosService: PeriodosService) { }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMINISTRADOR')
  @ApiOperation({ summary: '[ADMINISTRADOR] Registra un nuevo periodo académico' })
  @Post()
  @HttpCode(201)
  create(@Body() createPeriodoDto: CreatePeriodoDto) {
    return this.periodosService.create(createPeriodoDto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMINISTRADOR')
  @ApiOperation({ summary: '[ADMINISTRADOR] Lista todos los periodos académicos' })
  @ApiQuery({
    name: 'estado',
    required: false,
    type: Boolean,
    description: 'Filtrar por estado activo (true/false)',
  })
  @Get()
  @HttpCode(200)
  findAll(@Query('estado') estado?: string) {
    const estadoBool =
      estado === 'true' ? true : estado === 'false' ? false : undefined;
    return this.periodosService.findAll(estadoBool);
  }
  /*
    @ApiOperation({ summary: '[Público] Obtiene un periodo por su ID' })
    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
      return this.periodosService.findOne(id);
    }
  
    @ApiOperation({ summary: '[Público] Actualiza un periodo académico' })
    @Patch(':id')
    update(
      @Param('id', ParseIntPipe) id: number,
      @Body() updatePeriodoDto: UpdatePeriodoDto,
    ) {
      return this.periodosService.update(id, updatePeriodoDto);
    }
  
    @ApiOperation({ summary: '[Público] Desactiva un periodo académico (estado = false)' })
    @Delete(':id')
    remove(@Param('id', ParseIntPipe) id: number) {
      return this.periodosService.remove(id);
    }
  
    @ApiOperation({ summary: '[Público] Reactiva un periodo académico (estado = true)' })
    @Patch(':id/restore')
    restore(@Param('id', ParseIntPipe) id: number) {
      return this.periodosService.restore(id);
    }*/
}
