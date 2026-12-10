import {
  Body,
  Controller,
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
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { MateriasService } from './materias.service.js';
import { CreateMateriaDto } from './dto/create-materia.dto.js';
import { UpdateMateriaDto } from './dto/update-materia.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

@ApiTags('materias')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('materias')
export class MateriasController {
  constructor(private readonly materiasService: MateriasService) { }

  @Roles('ADMINISTRADOR')
  @ApiOperation({ summary: '[ADMINISTRADOR] Crea una nueva materia (créditos: 3 o 4)' })
  @Post()
  @HttpCode(201)
  create(@Body() createMateriaDto: CreateMateriaDto) {
    return this.materiasService.create(createMateriaDto);
  }

  @Roles('ADMINISTRADOR')
  @ApiOperation({ summary: '[ADMINISTRADOR] Lista todas las materias' })
  @ApiQuery({
    name: 'search',
    required: false,
    type: String,
    description: 'Buscar materia por nombre',
  })
  @Get()
  @HttpCode(200)
  findAll(@Query('search') search?: string) {
    return this.materiasService.findAll(search);
  }
  /*
    @Roles('ADMINISTRADOR')
    @ApiOperation({ summary: '[ADMINISTRADOR] Actualiza una materia' })
    @Patch(':id')
    update(
      @Param('id', ParseIntPipe) id: number,
      @Body() updateMateriaDto: UpdateMateriaDto,
    ) {
      return this.materiasService.update(id, updateMateriaDto);
    }*/
}
