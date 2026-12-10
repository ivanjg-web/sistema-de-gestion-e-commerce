import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RegisterUserDto {
  @ApiProperty({
    description: 'Nombre completo del cliente',
    example: 'Juan Pérez',
  })
  @IsString()
  @IsNotEmpty()
  fullName: string;

  @ApiProperty({
    description: 'Correo electrónico del cliente',
    example: 'juan@gmail.com',
  })
  @IsEmail()
  email: string;

  @ApiProperty({ description: 'Contraseña de acceso', example: 'Cliente1234' })
  @IsString()
  @MinLength(8)
  password: string;

  @ApiPropertyOptional({
    description: 'Número de teléfono del cliente',
    example: '3001234567',
  })
  @IsOptional()
  @IsString()
  phone?: string;
}
