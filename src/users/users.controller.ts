import {
  Body,
  Controller,
  Post,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiTags,
  ApiUnauthorizedResponse,
  ApiOperation,
} from '@nestjs/swagger';
import { UsersService } from './users.service.js';
import { RegisterUserDto } from './dto/register-user.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { UserRole } from '../../generated/prisma/enums.js';
import { CreateEmployeeDto } from './dto/create-employee.dto.js';
import { UserResponseDto } from './dto/user-response.dto.js';

@ApiTags('Usuarios')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @ApiOperation({
    summary: 'Registrar un cliente',
    description:
      'Permite que una persona cree una cuenta en el sistema. El usuario se registra automáticamente con el rol CLIENTE_WEB y queda activo. No es posible seleccionar otro rol mediante este endpoint.',
  })
  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @ApiCreatedResponse({
    description: 'Cliente registrado correctamente',
    type: UserResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Los datos enviados no son válidos' })
  @ApiConflictResponse({
    description: 'Ya existe un usuario con ese correo electrónico',
  })
  register(@Body() registerUserDto: RegisterUserDto) {
    return this.usersService.register(registerUserDto);
  }

  @ApiOperation({
    summary: 'Crear un empleado',
    description:
      'Permite al administrador registrar nuevos empleados y asignarles los roles ADMIN, CAJERO o VENDEDOR. Requiere autenticación mediante JWT y permisos de administrador.',
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Post('employees')
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth()
  @ApiCreatedResponse({
    description: 'Empleado creado correctamente',
    type: UserResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Los datos enviados no son válidos' })
  @ApiUnauthorizedResponse({ description: 'No has iniciado sesión' })
  @ApiForbiddenResponse({
    description: 'No tienes permisos para esta operación',
  })
  @ApiConflictResponse({
    description: 'Ya existe un usuario con ese correo electrónico',
  })
  createEmployee(@Body() createEmployeeDto: CreateEmployeeDto) {
    return this.usersService.createEmployee(createEmployeeDto);
  }
}
