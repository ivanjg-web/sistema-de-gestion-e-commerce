import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  DeliveryMethod,
  PaymentMethod,
} from '../../../generated/prisma/client.js';
import {
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

class SocialOrderItemDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  productId: number;

  @ApiProperty({ example: 2 })
  @IsInt()
  @Min(1)
  quantity: number;
}

export class CreateSocialOrderDto {
  @ApiProperty({ example: 4, description: 'ID del cliente registrado' })
  @IsInt()
  @Min(1)
  customerId: number;

  @ApiProperty({ type: [SocialOrderItemDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => SocialOrderItemDto)
  items: SocialOrderItemDto[];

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

  @ApiProperty({ enum: PaymentMethod, example: PaymentMethod.TRANSFER })
  @IsEnum(PaymentMethod)
  paymentMethod: PaymentMethod;
}
