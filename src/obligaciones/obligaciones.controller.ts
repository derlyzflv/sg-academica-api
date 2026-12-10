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
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { ObligacionesService } from './obligaciones.service.js';
import { CreateObligacionDto } from './dto/create-obligacion.dto.js';
import { UpdateObligacionDto } from './dto/update-obligacion.dto.js';
import { ConceptoObligacion, EstadoObligacion, Rol } from '../generated/prisma/enums.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

@ApiTags('obligaciones')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('obligaciones')
export class ObligacionesController {
  constructor(private readonly obligacionesService: ObligacionesService) { }
  /*
    @Roles('ADMINISTRADOR', 'RECEPCIONISTA')
    @ApiOperation({ summary: '[ADMINISTRADOR, RECEPCIONISTA] Registra una nueva obligación de pago' })
    @Post()
    @HttpCode(201)
    create(@Body() createObligacionDto: CreateObligacionDto) {
      return this.obligacionesService.create(createObligacionDto);
    }*/

  @Roles('ESTUDIANTE', 'RECEPCIONISTA', 'ADMINISTRADOR')
  @ApiOperation({ summary: '[ESTUDIANTE, RECEPCIONISTA, ADMINISTRADOR] Lista obligaciones (Estudiante solo ve las suyas)' })
  @ApiQuery({
    name: 'id_estudiante',
    required: false,
    type: Number,
    description: 'Filtrar por ID de estudiante (ignorado para rol ESTUDIANTE)',
  })
  @ApiQuery({
    name: 'estado',
    required: false,
    enum: EstadoObligacion,
    description: 'Filtrar por estado de la obligación',
  })
  @ApiQuery({
    name: 'concepto',
    required: false,
    enum: ConceptoObligacion,
    description: 'Filtrar por concepto de la obligación',
  })
  @Get()
  @HttpCode(200)
  findAll(
    @Req() req: { user: { id: number; rol: Rol } },
    @Query('id_estudiante') id_estudiante?: string,
    @Query('estado') estado?: EstadoObligacion,
    @Query('concepto') concepto?: ConceptoObligacion,
  ) {
    const estudianteId =
      req.user.rol === Rol.ESTUDIANTE
        ? req.user.id
        : id_estudiante
          ? Number(id_estudiante)
          : undefined;
    return this.obligacionesService.findAll(estudianteId, estado, concepto);
  }
  /*
    @Roles('ESTUDIANTE', 'RECEPCIONISTA', 'ADMINISTRADOR')
    @ApiOperation({ summary: '[ESTUDIANTE, RECEPCIONISTA, ADMINISTRADOR] Obtiene una obligación por su ID' })
    @Get(':id')
    findOne(
      @Param('id', ParseIntPipe) id: number,
      @Req() req: { user: { id: number; rol: Rol } },
    ) {
      return this.obligacionesService.findOne(id, req.user);
    }
  
    @Roles('ADMINISTRADOR', 'RECEPCIONISTA')
    @ApiOperation({ summary: '[ADMINISTRADOR, RECEPCIONISTA] Actualiza una obligación' })
    @Patch(':id')
    update(
      @Param('id', ParseIntPipe) id: number,
      @Body() updateObligacionDto: UpdateObligacionDto,
    ) {
      return this.obligacionesService.update(id, updateObligacionDto);
    }
  
    @Roles('ADMINISTRADOR', 'RECEPCIONISTA')
    @ApiOperation({ summary: '[ADMINISTRADOR, RECEPCIONISTA] Anula una obligación (estado = ANULADO)' })
    @Delete(':id')
    remove(@Param('id', ParseIntPipe) id: number) {
      return this.obligacionesService.remove(id);
    }
  
    @Roles('ADMINISTRADOR', 'RECEPCIONISTA')
    @ApiOperation({ summary: '[ADMINISTRADOR, RECEPCIONISTA] Restaura una obligación (estado = PENDIENTE)' })
    @Patch(':id/restore')
    restore(@Param('id', ParseIntPipe) id: number) {
      return this.obligacionesService.restore(id);
    }*/
}
