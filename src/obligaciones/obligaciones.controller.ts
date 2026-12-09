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
import { ObligacionesService } from './obligaciones.service.js';
import { CreateObligacionDto } from './dto/create-obligacion.dto.js';
import { UpdateObligacionDto } from './dto/update-obligacion.dto.js';
import { EstadoObligacion } from '../generated/prisma/enums.js';

@ApiTags('obligaciones')
@Controller('obligaciones')
export class ObligacionesController {
  constructor(private readonly obligacionesService: ObligacionesService) {}

  @ApiOperation({ summary: 'Registra una nueva obligación de pago' })
  @Post()
  @HttpCode(201)
  create(@Body() createObligacionDto: CreateObligacionDto) {
    return this.obligacionesService.create(createObligacionDto);
  }

  @ApiOperation({ summary: 'Lista todas las obligaciones' })
  @ApiQuery({
    name: 'id_estudiante',
    required: false,
    type: Number,
    description: 'Filtrar por ID de estudiante',
  })
  @ApiQuery({
    name: 'estado',
    required: false,
    enum: EstadoObligacion,
    description: 'Filtrar por estado de la obligación',
  })
  @Get()
  @HttpCode(200)
  findAll(
    @Query('id_estudiante') id_estudiante?: string,
    @Query('estado') estado?: EstadoObligacion,
  ) {
    return this.obligacionesService.findAll(
      id_estudiante ? Number(id_estudiante) : undefined,
      estado,
    );
  }

  @ApiOperation({ summary: 'Obtiene una obligación por su ID' })
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.obligacionesService.findOne(id);
  }

  @ApiOperation({ summary: 'Actualiza una obligación' })
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateObligacionDto: UpdateObligacionDto,
  ) {
    return this.obligacionesService.update(id, updateObligacionDto);
  }

  @ApiOperation({ summary: 'Anula una obligación (estado = ANULADO)' })
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.obligacionesService.remove(id);
  }

  @ApiOperation({ summary: 'Restaura una obligación (estado = PENDIENTE)' })
  @Patch(':id/restore')
  restore(@Param('id', ParseIntPipe) id: number) {
    return this.obligacionesService.restore(id);
  }
}
