import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateEstudianteDto } from './dto/create-estudiante.dto.js';
import { UpdateEstudianteDto } from './dto/update-estudiante.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';
import { TutoresService } from '../tutores/tutores.service.js';
import { Rol, EstadoUsuario } from '../generated/prisma/enums.js';
import { UsuariosService } from '../usuarios/usuarios.service.js';

const estudianteInclude = {
  usuario: {
    omit: { password: true, fecha_eliminacion: true },
  },
  tutor: true,
} as const;

@Injectable()
export class EstudiantesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly usuariosService: UsuariosService,
    private readonly tutoresService: TutoresService,
  ) { }

  private generarCodigoMatricula(usuarioId: number): string {
    const year = new Date().getFullYear();
    return `EST-${year}-${String(usuarioId).padStart(4, '0')}`;
  }

  async create(createEstudianteDto: CreateEstudianteDto) {
    const { id, tutor } = createEstudianteDto;
    const codigo_matricula =
      createEstudianteDto.codigo_matricula ?? this.generarCodigoMatricula(id);

    const usuario = await this.usuariosService.findOne(id);
    if (usuario.rol != Rol.ESTUDIANTE) {
      throw new ConflictException(`El usuario con id ${id} no es estudiante`);
    }

    const existeEstudiante = await this.prisma.estudiante.findUnique({
      where: { id },
    });
    if (existeEstudiante) {
      throw new ConflictException(
        `El usuario con id ${id} ya está registrado como estudiante`,
      );
    }

    return await this.prisma.estudiante.create({
      data: {
        codigo_matricula,
        usuario: { connect: { id } },
        tutor: { create: tutor },
      },
      include: estudianteInclude,
    });
  }

  async createPostulante(
    dto: Omit<CreateEstudianteDto, 'codigo_matricula'>,
    tx: Prisma.TransactionClient = this.prisma,
  ) {
    const year = new Date().getFullYear();
    const codigo_matricula = `TMP-${year}-${String(dto.id).padStart(4, '0')}`;

    return await tx.estudiante.create({
      data: {
        codigo_matricula,
        usuario: { connect: { id: dto.id } },
        tutor: { create: dto.tutor },
      },
      include: estudianteInclude,
    });
  }

  async asignarCodigoMatricula(
    id: number,
    matriculaId: number,
    tx: Prisma.TransactionClient = this.prisma,
  ) {
    const year = new Date().getFullYear();
    return await tx.estudiante.update({
      where: { id },
      data: {
        codigo_matricula: `EST-${year}-${String(matriculaId).padStart(4, '0')}`,
      },
    });
  }

  async findAll(filtros?: {
    estado_operativo?: EstadoUsuario;
    search?: string;
  }) {
    const search = filtros?.search?.trim();

    return await this.prisma.estudiante.findMany({
      orderBy: { id: 'asc' },
      where: {
        usuario: {
          fecha_eliminacion: null,
          ...(filtros?.estado_operativo !== undefined && {
            estado_operativo: filtros.estado_operativo,
          }),
        },
        ...(search && {
          OR: [
            { codigo_matricula: { contains: search, mode: 'insensitive' } },
            { usuario: { nombre_completo: { contains: search, mode: 'insensitive' } } },
            { usuario: { email: { contains: search, mode: 'insensitive' } } },
          ],
        }),
      },
      include: estudianteInclude,
    });
  }

  async findOne(id: number, tx: Prisma.TransactionClient = this.prisma) {
    const estudiante = await tx.estudiante.findUnique({
      where: { id },
      include: estudianteInclude,
    });
    if (!estudiante) {
      throw new NotFoundException(`El id ${id} no corresponde a un estudiante`);
      // throw new NotFoundException(`El estudiante con id ${id} no existe`);
    }
    return estudiante;
  }

  async findByCodigoMatricula(codigo_matricula: string) {
    const estudiante = await this.prisma.estudiante.findUnique({
      where: { codigo_matricula },
      include: estudianteInclude,
    });
    if (!estudiante) {
      throw new NotFoundException(
        `El estudiante con matrícula ${codigo_matricula} no existe`,
      );
    }
    return estudiante;
  }

  async update(id: number, updateEstudianteDto: UpdateEstudianteDto) {
    await this.findOne(id);
    const { id_tutor } = updateEstudianteDto;

    if (id_tutor !== undefined) {
      await this.tutoresService.findOne(id_tutor);
    }

    // if (codigo_matricula !== undefined) {
    //   const existeMatricula = await this.prisma.estudiante.findUnique({
    //     where: { codigo_matricula },
    //   });
    //   if (existeMatricula && existeMatricula.id !== id) {
    //     throw new ConflictException(
    //       `El código de matrícula ${codigo_matricula} ya está en uso`,
    //     );
    //   }
    // }

    return await this.prisma.estudiante.update({
      where: { id },
      data: {
        // ...(codigo_matricula !== undefined && { codigo_matricula }),
        ...(id_tutor !== undefined && { tutor: { connect: { id: id_tutor } } }),
      },
      include: estudianteInclude,
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    return await this.prisma.estudiante.delete({
      where: { id },
      include: estudianteInclude,
    });
  }
}
