import {
  Controller,
  Get,
  HttpCode,
  Post,
  Body,
  Patch,
  Param,
  ParseIntPipe,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiExcludeEndpoint, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { PagosService } from './pagos.service.js';
import { CreatePagoDto } from './dto/create-pago.dto.js';
import { PagarPasarelaDto } from './dto/pagar-pasarela.dto.js';
import { UpdatePagoDto } from './dto/update-pago.dto.js';
import { ValidarPagoDto } from './dto/validar-pago.dto.js';
import { ConceptoObligacion, EstadoValidacionPago, Rol } from '../generated/prisma/enums.js';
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
    summary: '[ESTUDIANTE] Paga una obligación en línea mediante MockPay Pasarela',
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
  @ApiOperation({ summary: '[RECEPCIONISTA, ADMINISTRADOR] Registra un nuevo pago para una obligación' })
  @Post()
  @HttpCode(201)
  create(@Body() createPagoDto: CreatePagoDto) {
    return this.pagosService.create(createPagoDto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ESTUDIANTE', 'RECEPCIONISTA', 'ADMINISTRADOR')
  @ApiOperation({ summary: '[ESTUDIANTE, RECEPCIONISTA, ADMINISTRADOR] Lista pagos (Estudiante solo ve los suyos)' })
  @ApiQuery({
    name: 'estado_validacion',
    required: false,
    enum: EstadoValidacionPago,
    description: 'Filtrar por estado de validación del pago',
  })
  @ApiQuery({
    name: 'id_estudiante',
    required: false,
    type: Number,
    description: 'Filtrar por ID de estudiante (ignorado para rol ESTUDIANTE)',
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
    @Query('estado_validacion') estado_validacion?: EstadoValidacionPago,
    @Query('id_estudiante') id_estudiante?: string,
    @Query('concepto') concepto?: ConceptoObligacion,
  ) {
    return this.pagosService.findAll(
      {
        estado_validacion,
        id_estudiante: id_estudiante ? Number(id_estudiante) : undefined,
        concepto,
      },
      req.user,
    );
  }

  @ApiExcludeEndpoint()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ESTUDIANTE', 'RECEPCIONISTA', 'ADMINISTRADOR')
  @ApiOperation({ summary: '[ESTUDIANTE, RECEPCIONISTA, ADMINISTRADOR] Obtiene un pago por su ID' })
  @Get(':id')
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: { user: { id: number; rol: Rol } },
  ) {
    return this.pagosService.findOne(id, req.user);
  }

  @ApiExcludeEndpoint()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('RECEPCIONISTA', 'ADMINISTRADOR')
  @ApiOperation({ summary: '[RECEPCIONISTA, ADMINISTRADOR] Actualiza los datos de un pago' })
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updatePagoDto: UpdatePagoDto,
  ) {
    return this.pagosService.update(id, updatePagoDto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('RECEPCIONISTA', 'ADMINISTRADOR')
  @ApiOperation({
    summary: '[RECEPCIONISTA, ADMINISTRADOR] Valida (aprueba o rechaza) un pago y marca la obligación como PAGADO si se aprueba',
  })
  @Patch(':id/validar')
  validar(
    @Param('id', ParseIntPipe) id: number,
    @Body() validarPagoDto: ValidarPagoDto,
  ) {
    return this.pagosService.validar(id, validarPagoDto);
  }

  @ApiExcludeEndpoint()
  @ApiOperation({ summary: '[Público] Recibe notificaciones webhook de MockPay Gateway' })
  @Post('webhook')
  @HttpCode(200)
  handleWebhook(@Body() body: Record<string, any>) {
    return this.pagosService.handleWebhook(body);
  }
  /*
  @ApiOperation({ summary: 'Elimina un registro de pago' })
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.pagosService.remove(id);
  }
  */
}
