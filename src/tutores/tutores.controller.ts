import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { TutoresService } from './tutores.service.js';
import { CreateTutorDto } from './dto/create-tutor.dto.js';
import { UpdateTutorDto } from './dto/update-tutor.dto.js';

@Controller('tutores')
export class TutoresController {
  constructor(private readonly tutoresService: TutoresService) { }

  @Post()
  create(@Body() CreateTutorDto: CreateTutorDto) {
    return this.tutoresService.create(CreateTutorDto);
  }

  @Get()
  findAll() {
    return this.tutoresService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.tutoresService.findOne(+id);
  }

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
