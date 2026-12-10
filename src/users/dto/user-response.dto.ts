import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserRole } from '../../../generated/prisma/enums.js';

export class UserResponseDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'Juan Pérez' })
  fullName: string;

  @ApiProperty({ example: 'juan@gmail.com' })
  email: string;

  @ApiPropertyOptional({
    description: 'Número de teléfono del usuario',
    example: '3001234567',
    nullable: true,
  })
  phone: string | null;

  @ApiProperty({
    enum: UserRole,
    example: UserRole.CLIENTE_WEB,
  })
  role: UserRole;

  @ApiProperty({ example: true })
  isActive: boolean;

  @ApiProperty({
    type: String,
    format: 'date-time',
    example: '2026-12-10T04:00:31.734Z',
  })
  createdAt: Date;
}
