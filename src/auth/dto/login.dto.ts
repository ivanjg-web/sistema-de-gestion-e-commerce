import { IsEmail, IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({
    description: 'Correo electrónico registrado en el sistema',
    example: 'admin@pos.test',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    description: 'Contraseña de acceso del usuario',
    example: 'Admin1234',
  })
  @IsString()
  @IsNotEmpty()
  password: string;
}
