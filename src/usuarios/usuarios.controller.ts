import {
  Body,
  Controller,
  Delete,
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
import { UsuariosService } from './usuarios.service.js';
import { UpdateUsuarioDto } from './dto/update-usuario.dto.js';
import { EstadoUsuario, Rol } from '../generated/prisma/enums.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

@ApiTags('usuarios')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMINISTRADOR')
@Controller('usuarios')
export class UsuariosController {
  constructor(private readonly usuariosService: UsuariosService) { }

  @ApiOperation({
    summary:
      '[ADMINISTRADOR] Lista usuarios con filtros opcionales (incluye INACTIVO si se filtra por estado_operativo)',
  })
  @ApiQuery({ name: 'rol', required: false, enum: Rol })
  @ApiQuery({ name: 'estado_operativo', required: false, enum: EstadoUsuario })
  @ApiQuery({
    name: 'search',
    required: false,
    description: 'Buscar por nombre completo o email',
  })
  @Get()
  @HttpCode(200)
  findAll(
    @Query('rol') rol?: Rol,
    @Query('estado_operativo') estado_operativo?: EstadoUsuario,
    @Query('search') search?: string,
  ) {
    return this.usuariosService.findAll({ rol, estado_operativo, search });
  }

  @ApiOperation({
    summary:
      '[ADMINISTRADOR] Actualiza credenciales, datos básicos o estado_operativo de un usuario',
  })
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUsuarioDto: UpdateUsuarioDto,
  ) {
    return this.usuariosService.update(id, updateUsuarioDto);
  }

  @ApiOperation({ summary: '[ADMINISTRADOR] Desactiva (soft delete) un usuario' })
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.usuariosService.remove(id);
  }

  @ApiOperation({ summary: '[ADMINISTRADOR] Restaura un usuario eliminado' })
  @Patch(':id/restore')
  restore(@Param('id', ParseIntPipe) id: number) {
    return this.usuariosService.restore(id);
  }
}
