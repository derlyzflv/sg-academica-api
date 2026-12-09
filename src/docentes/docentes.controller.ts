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
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { DocentesService } from './docentes.service.js';
import { CreateDocenteDto } from './dto/create-docente.dto.js';
import { UpdateDocenteDto } from './dto/update-docente.dto.js';

@ApiTags('docentes')
@Controller('docentes')
export class DocentesController {
  constructor(private readonly docentesService: DocentesService) {}

  @ApiOperation({ summary: 'Registra un nuevo docente' })
  @Post()
  @HttpCode(201)
  create(@Body() createDocenteDto: CreateDocenteDto) {
    return this.docentesService.create(createDocenteDto);
  }

  @ApiOperation({ summary: 'Lista todos los docentes activos' })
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

  @ApiOperation({ summary: 'Obtiene un docente por su ID' })
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.docentesService.findOne(id);
  }

  @ApiOperation({ summary: 'Actualiza los datos de un docente' })
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateDocenteDto: UpdateDocenteDto,
  ) {
    return this.docentesService.update(id, updateDocenteDto);
  }

  @ApiOperation({ summary: 'Elimina el registro de un docente' })
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.docentesService.remove(id);
  }
}
