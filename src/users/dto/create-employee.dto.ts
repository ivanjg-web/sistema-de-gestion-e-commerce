import {
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';
import { UserRole } from '../../../generated/prisma/enums.js';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

const EMPLOYEE_ROLES = [
  UserRole.ADMIN,
  UserRole.CAJERO,
  UserRole.VENDEDOR,
] as const;

export class CreateEmployeeDto {
  @ApiProperty({
    description: 'Nombre completo del empleado',
    example: 'Carlos Gómez',
  })
  @IsString()
  @IsNotEmpty()
  fullName: string;

  @ApiProperty({
    description: 'Correo electrónico del empleado',
    example: 'carlos@pos.test',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    description: 'Contraseña inicial del empleado',
    example: 'Empleado1234',
  })
  @IsString()
  @MinLength(8)
  password: string;

  @ApiPropertyOptional({
    description: 'Número de teléfono del empleado',
    example: '3101234567',
  })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({
    description: 'Rol asignado al empleado',
    enum: ['ADMIN', 'CAJERO', 'VENDEDOR'],
    example: 'CAJERO',
  })
  @IsIn(EMPLOYEE_ROLES)
  role: (typeof EMPLOYEE_ROLES)[number];
}
