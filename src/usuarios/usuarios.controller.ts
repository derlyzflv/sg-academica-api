import { Controller, Get, HttpCode, Post, Put, Body, Patch, Param, Delete } from '@nestjs/common';
import { UsuariosService } from './usuarios.service.js';
import { CreateUsuarioDto } from './dto/create-usuario.dto.js';
import { CreatePostulanteDto } from './dto/create-postulante.dto.js';
import { UpdateUsuarioDto } from './dto/update-usuario.dto.js';
import { ApiOperation } from '@nestjs/swagger';

@Controller('usuarios')
export class UsuariosController {
  constructor(private readonly usuariosService: UsuariosService) { }

  @ApiOperation({ summary: 'Registra un nuevo usuario' })
  @Post()
  @HttpCode(201)
  create(@Body() createUsuarioDto: CreateUsuarioDto) {
    return this.usuariosService.create(createUsuarioDto);
  }

  @ApiOperation({ summary: 'Registra un nuevo postulante (ESTUDIANTE / PENDIENTE)' })
  @Post('postulante')
  @HttpCode(201)
  createPostulante(@Body() createPostulanteDto: CreatePostulanteDto) {
    return this.usuariosService.createPostulante(createPostulanteDto);
  }

  @Get()
  @HttpCode(200)
  findAll() {
    return this.usuariosService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.usuariosService.findOne(+id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateUsuarioDto: UpdateUsuarioDto
  ) {
    return this.usuariosService.update(+id, updateUsuarioDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.usuariosService.remove(+id);
  }

  @Patch(':id/restore')
  restore(@Param('id') id: string) {
    return this.usuariosService.restore(+id);
  }
}
