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
import {
  ApiBearerAuth,
  ApiExcludeEndpoint,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { PagosService } from './pagos.service.js';
import { CreatePagoDto } from './dto/create-pago.dto.js';
import { PagarPasarelaDto } from './dto/pagar-pasarela.dto.js';
import { ValidarPagoDto } from './dto/validar-pago.dto.js';
import {
  ConceptoObligacion,
  EstadoValidacionPago,
  Rol,
} from '../generated/prisma/enums.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

@ApiTags('pagos')
@Controller('pagos')
export class PagosController {
  constructor(private readonly pagosService: PagosService) { }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ESTUDIANTE')
  @ApiOperation({
    summary: '[ESTUDIANTE] Paga una obligación propia en línea mediante MockPay Pasarela',
  })
  @Post('pasarela')
  @HttpCode(201)
  pagarConPasarela(
    @Body() pagarPasarelaDto: PagarPasarelaDto,
    @Req() req: { user: { id: number; rol: Rol } },
  ) {
    return this.pagosService.pagarConPasarela(pagarPasarelaDto, req.user);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('RECEPCIONISTA', 'ADMINISTRADOR')
  @ApiOperation({
    summary:
      '[RECEPCIONISTA, ADMINISTRADOR] Registra un pago manual en caja (EFECTIVO o TRANSFERENCIA) para una obligación',
  })
  @Post()
  @HttpCode(201)
  create(@Body() createPagoDto: CreatePagoDto) {
    return this.pagosService.create(createPagoDto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ESTUDIANTE', 'RECEPCIONISTA', 'ADMINISTRADOR')
  @ApiOperation({
    summary:
      '[ESTUDIANTE, RECEPCIONISTA, ADMINISTRADOR] Lista pagos (el ESTUDIANTE solo ve los suyos)',
  })
  @ApiQuery({
    name: 'estado_validacion',
    required: false,
    enum: EstadoValidacionPago,
    description: 'Filtrar por estado de validación del pago (PENDIENTE, APROBADO, RECHAZADO)',
  })
  @ApiQuery({
    name: 'id_estudiante',
    required: false,
    type: Number,
    description:
      'ID del estudiante (proviene de la tabla estudiantes/usuarios, NO es el ID del pago). Se ignora si el usuario conectado es ESTUDIANTE',
  })
  @ApiQuery({
    name: 'concepto',
    required: false,
    enum: ConceptoObligacion,
    description: 'Filtrar por concepto de la obligación asociada',
  })
  @Get()
  @HttpCode(200)
  findAll(
    @Req() req: { user: { id: number; rol: Rol } },
    @Query('estado_validacion') estado_validacion?: EstadoValidacionPago,
    @Query('id_estudiante', new ParseIntPipe({ optional: true }))
    id_estudiante?: number,
    @Query('concepto') concepto?: ConceptoObligacion,
  ) {
    return this.pagosService.findAll(
      {
        estado_validacion,
        id_estudiante,
        concepto,
      },
      req.user,
    );
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('RECEPCIONISTA', 'ADMINISTRADOR')
  @ApiOperation({
    summary:
      '[RECEPCIONISTA, ADMINISTRADOR] Valida (aprueba o rechaza) un pago pendiente por ID de pago',
  })
  @Patch(':id/validar')
  validar(
    @Param('id', ParseIntPipe) id: number,
    @Body() validarPagoDto: ValidarPagoDto,
    @Req() req: { user: { id: number } },
  ) {
    return this.pagosService.validar(
      id,
      validarPagoDto.estado_validacion,
      req.user.id,
    );
  }

  @ApiExcludeEndpoint()
  @ApiOperation({ summary: '[Público] Recibe notificaciones webhook de MockPay Gateway' })
  @Post('webhook')
  @HttpCode(200)
  handleWebhook(@Body() body: Record<string, any>) {
    return this.pagosService.handleWebhook(body);
  }
}
