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
import { DocentesService } from './docentes.service.js';
import { CreateDocenteDto } from './dto/create-docente.dto.js';
import { UpdateDocenteDto } from './dto/update-docente.dto.js';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

@ApiTags('docentes')
@Controller('docentes')
export class DocentesController {
  constructor(private readonly docentesService: DocentesService) { }
  /*
    @ApiOperation({ summary: '[Público] Registra un nuevo docente' })
    @Post()
    @HttpCode(201)
    create(@Body() createDocenteDto: CreateDocenteDto) {
      return this.docentesService.create(createDocenteDto);
    }
  
    @ApiOperation({ summary: '[Público] Lista todos los docentes activos' })
    @ApiQuery({
      name: 'especialidad',
      required: false,
      description: 'Filtrar docentes por especialidad',
    })
    @Get()
    @HttpCode(200)
    findAll(@Query('especialidad') especialidad?: string) {
      return this.docentesService.findAll(especialidad);
    }
  
    @ApiOperation({ summary: '[Público] Obtiene un docente por su ID' })
    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
      return this.docentesService.findOne(id);
    }*/

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMINISTRADOR')
  @ApiOperation({ summary: '[ADMINISTRADOR] Actualiza los datos de un docente' })
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateDocenteDto: UpdateDocenteDto,
  ) {
    return this.docentesService.update(id, updateDocenteDto);
  }
  /*
    @ApiOperation({ summary: '[Público] Elimina el registro de un docente' })
    @Delete(':id')
    remove(@Param('id', ParseIntPipe) id: number) {
      return this.docentesService.remove(id);
    }*/
}
