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
import { ApiExcludeController, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { MatriculasService } from './matriculas.service.js';
import { CreateMatriculaDto } from './dto/create-matricula.dto.js';
import { UpdateMatriculaDto } from './dto/update-matricula.dto.js';
@ApiExcludeController()
@ApiTags('matriculas')
@Controller('matriculas')
export class MatriculasController {
  constructor(private readonly matriculasService: MatriculasService) { }

  @ApiOperation({ summary: '[Público] Registra una nueva matrícula' })
  @Post()
  @HttpCode(201)
  create(@Body() createMatriculaDto: CreateMatriculaDto) {
    return this.matriculasService.create(createMatriculaDto);
  }

  @ApiOperation({ summary: '[Público] Lista todas las matrículas' })
  @ApiQuery({
    name: 'id_periodo',
    required: false,
    type: Number,
    description: 'Filtrar por ID de periodo',
  })
  @ApiQuery({
    name: 'id_estudiante',
    required: false,
    type: Number,
    description: 'Filtrar por ID de estudiante',
  })
  @Get()
  @HttpCode(200)
  findAll(
    @Query('id_periodo') id_periodo?: string,
    @Query('id_estudiante') id_estudiante?: string,
  ) {
    return this.matriculasService.findAll(
      id_periodo ? Number(id_periodo) : undefined,
      id_estudiante ? Number(id_estudiante) : undefined,
    );
  }

  @ApiOperation({ summary: '[Público] Obtiene una matrícula por su ID' })
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.matriculasService.findOne(id);
  }

  /*
  @ApiOperation({ summary: 'Actualiza una matrícula' })
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateMatriculaDto: UpdateMatriculaDto,
  ) {
    return this.matriculasService.update(id, updateMatriculaDto);
  }
  */
  @ApiOperation({ summary: '[Público] Anula una matrícula (estado = false)' })
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.matriculasService.remove(id);
  }

  @ApiOperation({ summary: '[Público] Restaura una matrícula (estado = true)' })
  @Patch(':id/restore')
  restore(@Param('id', ParseIntPipe) id: number) {
    return this.matriculasService.restore(id);
  }
}
