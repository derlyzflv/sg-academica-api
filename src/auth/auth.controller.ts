import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Patch,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import type { Request as ExpressRequest } from 'express';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { MyUpdateDto } from './dto/my-update.dto.js';
import { JwtAuthGuard } from './guards/jwt-auth.guard.js';
import { RolesGuard } from './guards/roles.guard.js';
import { LocalAuthGuard } from './guards/local-auth.guard.js';
import { Roles } from './decorators/roles.decorator.js';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) { }

  @Post('register')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMINISTRADOR')
  @ApiOperation({
    summary:
      '[ADMINISTRADOR] Registra un usuario interno (ADMINISTRADOR, RECEPCIONISTA o DOCENTE)',
  })
  @HttpCode(HttpStatus.CREATED)
  register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @ApiOperation({ summary: '[Público] Inicia sesión con Passport Local y devuelve un JWT' })
  @ApiBody({ type: LoginDto })
  @UseGuards(LocalAuthGuard)
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Request() req: ExpressRequest) {
    return this.authService.login(req.user);
  }

  @Patch('myUpdate')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary:
      '[Autenticado] Actualiza el perfil del usuario conectado (tutor si es ESTUDIANTE, especialidad si es DOCENTE)',
  })
  @HttpCode(HttpStatus.OK)
  myUpdate(@Request() req: ExpressRequest, @Body() myUpdateDto: MyUpdateDto) {
    return this.authService.myUpdate(req.user, myUpdateDto);
  }
}
