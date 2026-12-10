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
  UseGuards
} from '@nestjs/common';
import { ApiBearerAuth, ApiExcludeController, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { EstudiantesService } from './estudiantes.service.js';
import { CreateEstudianteDto } from './dto/create-estudiante.dto.js';
import { UpdateEstudianteDto } from './dto/update-estudiante.dto.js';
import { EstadoUsuario } from '../generated/prisma/enums.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

@ApiTags('estudiantes')
@Controller('estudiantes')
export class EstudiantesController {
  constructor(private readonly estudiantesService: EstudiantesService) { }
  /*
    @ApiOperation({ summary: '[Público] Registra un nuevo estudiante' })
    @Post()
    @HttpCode(201)
    create(@Body() createEstudianteDto: CreateEstudianteDto) {
      return this.estudiantesService.create(createEstudianteDto);
    }*/

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMINISTRADOR', 'RECEPCIONISTA')
  @ApiOperation({ summary: '[ADMINISTRADOR, RECEPCIONISTA] Lista estudiantes con filtros' })
  @ApiQuery({
    name: 'estado_operativo',
    required: false,
    enum: EstadoUsuario,
    description: 'Filtrar por estado operativo del estudiante',
  })
  @ApiQuery({
    name: 'search',
    required: false,
    type: String,
    description: 'Buscar por nombre, email o código de matrícula',
  })
  @Get()
  @HttpCode(200)
  findAll(
    @Query('estado_operativo') estado_operativo?: EstadoUsuario,
    @Query('search') search?: string,
  ) {
    return this.estudiantesService.findAll({ estado_operativo, search });
  }
  /*
    @ApiOperation({ summary: '[Público] Busca un estudiante por código de matrícula' })
    @Get('matricula/:codigo')
    findByCodigoMatricula(@Param('codigo') codigo: string) {
      return this.estudiantesService.findByCodigoMatricula(codigo);
    }
  
    @ApiOperation({ summary: '[Público] Obtiene un estudiante por su ID' })
    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
      return this.estudiantesService.findOne(id);
    }
  
    @ApiOperation({ summary: '[Público] Actualiza los datos de un estudiante' })
    @Patch(':id')
    update(
      @Param('id', ParseIntPipe) id: number,
      @Body() updateEstudianteDto: UpdateEstudianteDto,
    ) {
      return this.estudiantesService.update(id, updateEstudianteDto);
    }
    
    @ApiOperation({ summary: 'Elimina el registro de un estudiante' })
    @Delete(':id')
    remove(@Param('id', ParseIntPipe) id: number) {
      return this.estudiantesService.remove(id);
    }*/
}
