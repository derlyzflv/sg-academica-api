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
} from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { PostulantesService } from './postulantes.service.js';
import { CreatePostulantePasarelaDto } from './dto/create-postulante-pasarela.dto.js';
import { CreatePostulanteCajaDto } from './dto/create-postulante-caja.dto.js';
import { AprobarPostulanteDto } from './dto/aprobar-postulante.dto.js';
import { ValidarPagoDto } from '../pagos/dto/validar-pago.dto.js';
import {
  EstadoValidacionPago,
  MetodoPago,
} from '../generated/prisma/enums.js';

@ApiTags('postulantes')
@Controller('postulantes')
export class PostulantesController {
  constructor(private readonly postulantesService: PostulantesService) {}

  @ApiOperation({
    summary: 'Registro público de postulante con pago en línea (MockPay Pasarela)',
  })
  @Post('pasarela')
  @HttpCode(201)
  registrarPasarela(@Body() dto: CreatePostulantePasarelaDto) {
    return this.postulantesService.registrar({
      ...dto,
      metodo_pago: MetodoPago.PASARELA,
    });
  }

  @ApiOperation({
    summary: 'Registro público de postulante con pago manual en caja (EFECTIVO / TRANSFERENCIA)',
  })
  @Post('caja')
  @HttpCode(201)
  registrarCaja(@Body() dto: CreatePostulanteCajaDto) {
    return this.postulantesService.registrar({
      ...dto,
      metodo_pago: dto.metodo_pago ?? MetodoPago.EFECTIVO,
    });
  }

  @ApiOperation({
    summary: 'Lista los postulantes pendientes con el estado de su pago',
  })
  @ApiQuery({
    name: 'metodo_pago',
    required: false,
    enum: MetodoPago,
    description: 'Filtrar por método de pago (PASARELA, EFECTIVO, TRANSFERENCIA)',
  })
  @ApiQuery({
    name: 'estado_validacion',
    required: false,
    enum: EstadoValidacionPago,
    description: 'Filtrar por estado de validación del pago (PENDIENTE, APROBADO, RECHAZADO)',
  })
  @ApiQuery({
    name: 'search',
    required: false,
    type: String,
    description: 'Buscar por nombre completo o email',
  })
  @Get('pendientes')
  @HttpCode(200)
  findPendientes(
    @Query('metodo_pago') metodo_pago?: MetodoPago,
    @Query('estado_validacion') estado_validacion?: EstadoValidacionPago,
    @Query('search') search?: string,
  ) {
    return this.postulantesService.findPendientes({
      metodo_pago,
      estado_validacion,
      search,
    });
  }

  @ApiOperation({
    summary: 'Valida (aprueba o rechaza) el pago pendiente de un postulante',
  })
  @Patch(':id/validar-pago')
  validarPago(
    @Param('id', ParseIntPipe) id: number,
    @Body() validarPagoDto: ValidarPagoDto,
  ) {
    return this.postulantesService.validarPago(id, validarPagoDto);
  }

  @ApiOperation({
    summary: 'Aprueba un postulante pendiente (solo si su pago está verificado)',
  })
  @Patch(':id/aprobar')
  aprobar(
    @Param('id', ParseIntPipe) id: number,
    @Body() aprobarPostulanteDto: AprobarPostulanteDto,
  ) {
    return this.postulantesService.aprobar(id, aprobarPostulanteDto);
  }
}
