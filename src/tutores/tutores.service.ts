import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateTutorDto } from './dto/create-tutor.dto.js';
import { UpdateTutorDto } from './dto/update-tutor.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class TutoresService {
  constructor(private readonly prisma: PrismaService) { }

  async create(CreateTutorDto: CreateTutorDto) {
    return await this.prisma.tutor.create({
      data: CreateTutorDto,
    });
  }

  async findAll() {
    return await this.prisma.tutor.findMany({
      orderBy: { id: 'asc' },
      include: { estudiantes: true },
    });
  }

  async findOne(id: number) {
    const tutor = await this.prisma.tutor.findUnique({
      where: { id },
      include: { estudiantes: true },
    });
    if (!tutor) {
      throw new NotFoundException(`El tutor con id ${id} no existe`);
    }
    return tutor;
  }

  async update(id: number, UpdateTutorDto: UpdateTutorDto) {
    await this.findOne(id);
    return await this.prisma.tutor.update({
      where: { id },
      data: UpdateTutorDto,
    });
  }

  async remove(id: number) {
    const tutor = await this.findOne(id);
    if (tutor.estudiantes.length > 0) {
      throw new ConflictException(
        `No se puede eliminar el tutor con id ${id} porque tiene estudiantes asociados`,
      );
    }
    return await this.prisma.tutor.delete({
      where: { id },
    });
  }
}
