import {
  Body,
  Controller,
  Post,
  HttpCode,
  HttpStatus,
  Req,
  UseGuards,
  Get,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiOkResponse,
  ApiTags,
  ApiUnauthorizedResponse,
  ApiOperation,
  ApiBody,
} from '@nestjs/swagger';
import type { Request } from 'express';
import { AuthService, AuthenticatedUser } from './auth.service.js';
import { LocalAuthGuard } from './guards/local-auth.guard.js';
import { JwtAuthGuard } from './guards/jwt-auth.guard.js';
import { AuthResponseDto } from './dto/auth-response.dto.js';
import { UserResponseDto } from '../users/dto/user-response.dto.js';
import { LoginDto } from './dto/login.dto.js';

type AuthenticatedRequest = Request & {
  user: AuthenticatedUser;
};

@ApiTags('Autenticación')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @ApiOperation({
    summary: 'Iniciar sesión',
    description:
      'Permite a los usuarios registrados autenticarse mediante su correo electrónico y contraseña. Si las credenciales son válidas, devuelve un token JWT y los datos públicos del usuario.',
  })
  @ApiBody({ type: LoginDto })
  @UseGuards(LocalAuthGuard)
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({
    description: 'Inicio de sesión exitoso',
    type: AuthResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Los datos enviados no son válidos' })
  @ApiUnauthorizedResponse({
    description: 'Credenciales inválidas o usuario inactivo',
  })
  login(@Req() req: AuthenticatedRequest) {
    return this.authService.login(req.user);
  }

  @ApiOperation({
    summary: 'Consultar mi perfil',
    description:
      'Obtiene los datos públicos del usuario autenticado mediante su token JWT. Permite identificar al usuario y conocer su rol para mantener y gestionar su sesión en la aplicación.',
  })
  @UseGuards(JwtAuthGuard)
  @Get('profile')
  @ApiBearerAuth()
  @ApiOkResponse({
    description: 'Perfil obtenido correctamente',
    type: UserResponseDto,
  })
  @ApiUnauthorizedResponse({
    description: 'No has iniciado sesión o el token no es válido',
  })
  getProfile(@Req() req: AuthenticatedRequest) {
    return req.user;
  }
}
