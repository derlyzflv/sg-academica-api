import {
  Controller,
  Get,
  HttpCode,
  ParseIntPipe,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { ObligacionesService } from './obligaciones.service.js';
import {
  ConceptoObligacion,
  EstadoObligacion,
  Rol,
} from '../generated/prisma/enums.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

@ApiTags('obligaciones')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('obligaciones')
export class ObligacionesController {
  constructor(private readonly obligacionesService: ObligacionesService) { }

  @Roles('ESTUDIANTE', 'RECEPCIONISTA', 'ADMINISTRADOR')
  @ApiOperation({
    summary:
      '[ESTUDIANTE, RECEPCIONISTA, ADMINISTRADOR] Lista obligaciones de pago (el ESTUDIANTE solo ve las suyas)',
  })
  @ApiQuery({
    name: 'id_estudiante',
    required: false,
    type: Number,
    description:
      'ID del estudiante (proviene de la tabla estudiantes/usuarios, NO es el ID de la obligación). Se ignora si el usuario conectado es ESTUDIANTE',
  })
  @ApiQuery({
    name: 'estado',
    required: false,
    enum: EstadoObligacion,
    description: 'Filtrar por estado de la obligación (PENDIENTE, PAGADO, VENCIDO, ANULADO)',
  })
  @ApiQuery({
    name: 'concepto',
    required: false,
    enum: ConceptoObligacion,
    description: 'Filtrar por concepto de la obligación (MATRICULA, INSCRIPCION, MENSUALIDAD, OTRO)',
  })
  @Get()
  @HttpCode(200)
  findAll(
    @Req() req: { user: { id: number; rol: Rol } },
    @Query('id_estudiante', new ParseIntPipe({ optional: true }))
    id_estudiante?: number,
    @Query('estado') estado?: EstadoObligacion,
    @Query('concepto') concepto?: ConceptoObligacion,
  ) {
    const estudianteId =
      req.user.rol === Rol.ESTUDIANTE ? req.user.id : id_estudiante;
    return this.obligacionesService.findAll(estudianteId, estado, concepto);
  }
}
