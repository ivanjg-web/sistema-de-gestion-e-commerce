import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  DeliveryMethod,
  PaymentMethod,
} from '../../../generated/prisma/client.js';
import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CheckoutDto {
  @ApiProperty({ enum: DeliveryMethod, example: DeliveryMethod.COURIER })
  @IsEnum(DeliveryMethod)
  deliveryMethod: DeliveryMethod;

  @ApiProperty({ example: 'Calle 10 # 20-30' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  shippingAddress: string;

  @ApiProperty({ example: 'Cali' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  city: string;

  @ApiPropertyOptional({ example: 'Casa de fachada blanca' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  deliveryReference?: string;

  @ApiProperty({ enum: PaymentMethod, example: PaymentMethod.CARD })
  @IsEnum(PaymentMethod)
  paymentMethod: PaymentMethod;
}
