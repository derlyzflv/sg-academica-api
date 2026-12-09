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
import { PagosService } from './pagos.service.js';
import { CreatePagoDto } from './dto/create-pago.dto.js';
import { UpdatePagoDto } from './dto/update-pago.dto.js';
import { ValidarPagoDto } from './dto/validar-pago.dto.js';
import { EstadoValidacionPago } from '../generated/prisma/enums.js';

@ApiTags('pagos')
@Controller('pagos')
export class PagosController {
  constructor(private readonly pagosService: PagosService) { }

  @ApiOperation({ summary: 'Registra un nuevo pago para una obligación' })
  @Post()
  @HttpCode(201)
  create(@Body() createPagoDto: CreatePagoDto) {
    return this.pagosService.create(createPagoDto);
  }

  @ApiOperation({ summary: 'Lista todos los pagos' })
  @ApiQuery({
    name: 'estado_validacion',
    required: false,
    enum: EstadoValidacionPago,
    description: 'Filtrar por estado de validación del pago',
  })
  @Get()
  @HttpCode(200)
  findAll(@Query('estado_validacion') estado_validacion?: EstadoValidacionPago) {
    return this.pagosService.findAll(estado_validacion);
  }

  @ApiOperation({ summary: 'Obtiene un pago por su ID' })
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.pagosService.findOne(id);
  }

  @ApiOperation({ summary: 'Actualiza los datos de un pago' })
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updatePagoDto: UpdatePagoDto,
  ) {
    return this.pagosService.update(id, updatePagoDto);
  }

  @ApiOperation({
    summary: 'Valida (aprueba o rechaza) un pago y marca la obligación como PAGADO si se aprueba',
  })
  @Patch(':id/validar')
  validar(
    @Param('id', ParseIntPipe) id: number,
    @Body() validarPagoDto: ValidarPagoDto,
  ) {
    return this.pagosService.validar(id, validarPagoDto);
  }

  @ApiOperation({ summary: 'Recibe notificaciones webhook de MockPay Gateway' })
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
