import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { DocentesService } from './docentes.service.js';
import { UpdateDocenteDto } from './dto/update-docente.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

@ApiTags('docentes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('docentes')
export class DocentesController {
  constructor(private readonly docentesService: DocentesService) { }

  @Roles('ADMINISTRADOR', 'RECEPCIONISTA')
  @ApiOperation({
    summary: '[ADMINISTRADOR, RECEPCIONISTA] Lista todos los docentes activos',
  })
  @ApiQuery({
    name: 'especialidad',
    required: false,
    description: 'Filtrar docentes por especialidad',
  })
  @Get()
  @HttpCode(200)
  findAll(@Query('especialidad') especialidad?: string) {
    return this.docentesService.findAll(especialidad);
  }

  @Roles('ADMINISTRADOR')
  @ApiOperation({ summary: '[ADMINISTRADOR] Actualiza los datos de un docente' })
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateDocenteDto: UpdateDocenteDto,
  ) {
    return this.docentesService.update(id, updateDocenteDto);
  }
}
