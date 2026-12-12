import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { ConfigModule } from '@nestjs/config';
import {
  envValidationOptions,
  envValidationSchema,
} from './config/env.validation.js';
import { ConfigService } from '@nestjs/config';
import { UsuariosModule } from './usuarios/usuarios.module.js';
import { EstudiantesModule } from './estudiantes/estudiantes.module.js';
import { TutoresModule } from './tutores/tutores.module.js';
import { DocentesModule } from './docentes/docentes.module.js';
import { PeriodosModule } from './periodos/periodos.module.js';
import { MatriculasModule } from './matriculas/matriculas.module.js';
import { ObligacionesModule } from './obligaciones/obligaciones.module.js';
import { PagosModule } from './pagos/pagos.module.js';
import { PostulantesModule } from './postulantes/postulantes.module.js';
import { AuthModule } from './auth/auth.module.js';
import { MateriasModule } from './materias/materias.module.js';
import { HorariosModule } from './horarios/horarios.module.js';
import { GruposModule } from './grupos/grupos.module.js';
import { InscripcionesModule } from './inscripciones/inscripciones.module.js';
import { TareasModule } from './tareas/tareas.module.js';
import { EntregasModule } from './entregas/entregas.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: envValidationSchema,
    }),
    TareasModule,
    EntregasModule,
    // Distributed tracing, auto-correlated logs, request/job metrics, error
    // telemetry, alarms, and more — out of the box. Sign up at https://observe.nestjs.com,
    // then run `npx @nestjs/observe link` to write your key pair into .env.
    ObserveModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
        appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
        serviceId: configService.get<string>(
          'OBSERVE_SERVICE_ID',
          'gestión-académica',
        ),
      })
    }),

    PrismaModule,

    UsuariosModule,

    EstudiantesModule,

    TutoresModule,

    DocentesModule,

    PeriodosModule,

    MatriculasModule,

    ObligacionesModule,

    PagosModule,

    PostulantesModule,

    AuthModule,

    MateriasModule,

    HorariosModule,

    GruposModule,

    InscripcionesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
