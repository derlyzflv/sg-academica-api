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
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { PostulantesService } from './postulantes.service.js';
import { CreatePostulantePasarelaDto } from './dto/create-postulante-pasarela.dto.js';
import { CreatePostulanteCajaDto } from './dto/create-postulante-caja.dto.js';
import { ValidarPagoDto } from '../pagos/dto/validar-pago.dto.js';
import {
  EstadoValidacionPago,
  MetodoPago,
} from '../generated/prisma/enums.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

@ApiTags('postulantes')
@Controller('postulantes')
export class PostulantesController {
  constructor(private readonly postulantesService: PostulantesService) { }

  @ApiOperation({
    summary: '[Público] Registro público de postulante con pago en línea (MockPay Pasarela)',
  })
  @Post('pasarela')
  @HttpCode(201)
  registrarPasarela(@Body() dto: CreatePostulantePasarelaDto) {
    return this.postulantesService.registrar({
      email: dto.email,
      password: dto.password,
      nombre_completo: dto.nombre_completo,
      tutor: dto.tutor,
      monto: dto.monto,
      currency: dto.currency,
      datos_pago: dto.datos_pago,
      metodo_pago: MetodoPago.PASARELA,
    });
  }

  @ApiOperation({
    summary: '[Público] Registro público de postulante con pago manual en caja (EFECTIVO / TRANSFERENCIA)',
  })
  @Post('caja')
  @HttpCode(201)
  registrarCaja(@Body() dto: CreatePostulanteCajaDto) {
    return this.postulantesService.registrar({
      email: dto.email,
      password: dto.password,
      nombre_completo: dto.nombre_completo,
      tutor: dto.tutor,
      monto: dto.monto,
      referencia: dto.referencia,
      metodo_pago: dto.metodo_pago ?? MetodoPago.EFECTIVO,
    });
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('RECEPCIONISTA', 'ADMINISTRADOR')
  @ApiOperation({
    summary: '[RECEPCIONISTA, ADMINISTRADOR] Lista los postulantes pendientes con el estado de su pago',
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

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('RECEPCIONISTA', 'ADMINISTRADOR')
  @ApiOperation({
    summary:
      '[RECEPCIONISTA, ADMINISTRADOR] Valida (aprueba o rechaza) el pago pendiente de un postulante',
  })
  @Patch(':id/validar-pago')
  validarPago(
    @Param('id', ParseIntPipe) id: number,
    @Body() validarPagoDto: ValidarPagoDto,
    @Req() req: { user: { id: number } },
  ) {
    return this.postulantesService.validarPago(
      id,
      validarPagoDto.estado_validacion,
      req.user.id,
    );
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('RECEPCIONISTA', 'ADMINISTRADOR')
  @ApiOperation({
    summary:
      '[RECEPCIONISTA, ADMINISTRADOR] Aprueba un postulante pendiente (solo si su pago de matrícula está verificado)',
  })
  @Patch(':id/aprobar')
  aprobar(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: { user: { id: number } },
  ) {
    return this.postulantesService.aprobar(id, req.user.id);
  }
}
