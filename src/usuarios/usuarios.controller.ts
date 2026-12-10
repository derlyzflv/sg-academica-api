import { Controller, Get, HttpCode, Post, Put, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { UsuariosService } from './usuarios.service.js';
import { CreateUsuarioDto } from './dto/create-usuario.dto.js';
import { CreatePostulanteDto } from './dto/create-postulante.dto.js';
import { UpdateUsuarioDto } from './dto/update-usuario.dto.js';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
@ApiTags('usuarios')
@Controller('usuarios')
export class UsuariosController {
  constructor(private readonly usuariosService: UsuariosService) { }
  /*
    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('ADMINISTRADOR')
    @ApiOperation({ summary: '[ADMINISTRADOR] Registra un nuevo usuario' })
    @Post()
    @HttpCode(201)
    create(@Body() createUsuarioDto: CreateUsuarioDto) {
      return this.usuariosService.create(createUsuarioDto);
    }*/
  /*
    @ApiOperation({ summary: '[Público] Registra un nuevo postulante (ESTUDIANTE / PENDIENTE)' })
    @Post('postulante')
    @HttpCode(201)
    createPostulante(@Body() createPostulanteDto: CreatePostulanteDto) {
      return this.usuariosService.createPostulante(createPostulanteDto);
    }*/

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMINISTRADOR')
  @ApiOperation({ summary: '[ADMINISTRADOR] Lista todos los usuarios' })
  @Get()
  @HttpCode(200)
  findAll() {
    return this.usuariosService.findAll();
  }
  /*
    @ApiOperation({ summary: '[Público] Obtiene un usuario por su ID' })
    @Get(':id')
    findOne(@Param('id') id: string) {
      return this.usuariosService.findOne(+id);
    }*/
  /*
    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('ADMINISTRADOR')
    @ApiOperation({ summary: '[ADMINISTRADOR] Actualiza los datos de un usuario' })
    @Patch(':id')
    update(
      @Param('id') id: string,
      @Body() updateUsuarioDto: UpdateUsuarioDto
    ) {
      return this.usuariosService.update(+id, updateUsuarioDto);
    }*/

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMINISTRADOR')
  @ApiOperation({ summary: '[ADMINISTRADOR] Elimina un usuario' })
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.usuariosService.remove(+id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMINISTRADOR')
  @ApiOperation({ summary: '[ADMINISTRADOR] Restaura un usuario' })
  @Patch(':id/restore')
  restore(@Param('id') id: string) {
    return this.usuariosService.restore(+id);
  }
}
