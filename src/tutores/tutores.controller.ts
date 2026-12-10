import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { ApiExcludeController, ApiOperation } from '@nestjs/swagger';
import { TutoresService } from './tutores.service.js';
import { CreateTutorDto } from './dto/create-tutor.dto.js';
import { UpdateTutorDto } from './dto/update-tutor.dto.js';
@ApiExcludeController()
@Controller('tutores')
export class TutoresController {
  constructor(private readonly tutoresService: TutoresService) { }

  @ApiOperation({ summary: '[Público] Registra un nuevo tutor' })
  @Post()
  create(@Body() CreateTutorDto: CreateTutorDto) {
    return this.tutoresService.create(CreateTutorDto);
  }

  @ApiOperation({ summary: '[Público] Lista todos los tutores' })
  @Get()
  findAll() {
    return this.tutoresService.findAll();
  }

  @ApiOperation({ summary: '[Público] Obtiene un tutor por su ID' })
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.tutoresService.findOne(+id);
  }

  @ApiOperation({ summary: '[Público] Actualiza los datos de un tutor' })
  @Patch(':id')
  update(@Param('id') id: string, @Body() UpdateTutorDto: UpdateTutorDto) {
    return this.tutoresService.update(+id, UpdateTutorDto);
  }

  /*
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.tutoresService.remove(+id);
  }
  */
}
