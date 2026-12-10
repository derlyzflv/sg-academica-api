import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module.js';
import 'dotenv/config'
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'
import { PrismaExceptionFilter } from './prisma/prisma-exception.filter.js';
import { LoggingInterceptor } from './common/logging.interceptor.js'
import { TransformInterceptor } from './common/transform.interceptor.js'
import { ConfigService } from '@nestjs/config';
import { EnvVars } from './config/env.validation.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });

  const configService = app.get(ConfigService<EnvVars, true>);
  const port = configService.get('PORT', { infer: true });

  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }))

  const config = new DocumentBuilder()
    .setTitle('SGAF')
    .setDescription('API de la academia')
    .setVersion('1.0')
    .addTag('App')
    .addTag('auth')
    .addTag('usuarios')
    .addTag('postulantes')
    .addBearerAuth()
    .build()

  const document = SwaggerModule.createDocument(app, config)
  // SwaggerModule.setup('api/docs', app, document)

  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
    customJsStr: `
      setInterval(() => {
        const auth = localStorage.getItem('authorized');
        const root = document.querySelector('#swagger-ui');
        if (!root) return;
        let banner = document.getElementById('user-session-banner');
        if (!banner) {
          banner = document.createElement('div');
          banner.id = 'user-session-banner';
          banner.style.cssText = 'position:sticky;top:0;z-index:9999;width:100%;box-sizing:border-box;background:#1b1b1b;color:#fff;font-family:sans-serif;font-size:13px;padding:8px 20px;display:flex;align-items:center;justify-content:space-between;border-bottom:2px solid #333;box-shadow:0 2px 6px rgba(0,0,0,0.2);';
          root.prepend(banner);
        }
        if (auth) {
          try {
            const parsed = JSON.parse(auth);
            const token = parsed.bearer?.value;
            const payload = JSON.parse(atob(token.split('.')[1]));
            banner.style.borderBottomColor = '#49cc90';
            banner.innerHTML = '<span><strong style="color:#49cc90;">👤 Sesión activa</strong></span><span><strong>Rol:</strong> ' + (payload.rol ?? '-') + ' &nbsp;|&nbsp; <strong>ID:</strong> ' + (payload.sub ?? '-') + ' &nbsp;|&nbsp; <strong>Correo:</strong> ' + (payload.email ?? '-') + '</span>';
            return;
          } catch (e) {}
        }
        banner.style.borderBottomColor = '#333';
        banner.innerHTML = '<span>🔒 <strong>No autenticado</strong></span><span style="color:#aaa;">Inicia sesión en POST /auth/login y pega el token en Authorize</span>';
      }, 1000);
    `,
  });

  app.useGlobalFilters(new PrismaExceptionFilter);

  app.useGlobalInterceptors(new LoggingInterceptor(), new TransformInterceptor())

  await app.listen(port);
}
await bootstrap();
