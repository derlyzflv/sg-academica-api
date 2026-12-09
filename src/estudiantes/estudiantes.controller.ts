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
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { EstudiantesService } from './estudiantes.service.js';
import { CreateEstudianteDto } from './dto/create-estudiante.dto.js';
import { UpdateEstudianteDto } from './dto/update-estudiante.dto.js';

@ApiTags('Estudiantes')
@Controller('estudiantes')
export class EstudiantesController {
  constructor(private readonly estudiantesService: EstudiantesService) { }

  @ApiOperation({ summary: 'Registra un nuevo estudiante' })
  @Post()
  @HttpCode(201)
  create(@Body() createEstudianteDto: CreateEstudianteDto) {
    return this.estudiantesService.create(createEstudianteDto);
  }

  @ApiOperation({ summary: 'Lista todos los estudiantes activos' })
  @Get()
  @HttpCode(200)
  findAll() {
    return this.estudiantesService.findAll();
  }

  @ApiOperation({ summary: 'Busca un estudiante por código de matrícula' })
  @Get('matricula/:codigo')
  findByCodigoMatricula(@Param('codigo') codigo: string) {
    return this.estudiantesService.findByCodigoMatricula(codigo);
  }

  @ApiOperation({ summary: 'Obtiene un estudiante por su ID' })
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.estudiantesService.findOne(id);
  }

  @ApiOperation({ summary: 'Actualiza los datos de un estudiante' })
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateEstudianteDto: UpdateEstudianteDto,
  ) {
    return this.estudiantesService.update(id, updateEstudianteDto);
  }
  /*
  @ApiOperation({ summary: 'Elimina el registro de un estudiante' })
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.estudiantesService.remove(id);
  }
  */
}
