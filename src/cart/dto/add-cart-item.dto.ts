import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Min } from 'class-validator';

export class AddCartItemDto {
  @ApiProperty({
    example: 1,
    description: 'ID del producto que se agregará al carrito',
  })
  @IsInt()
  @Min(1)
  productId: number;

  @ApiProperty({
    example: 2,
    description: 'Cantidad de unidades que se agregarán',
  })
  @IsInt()
  @Min(1)
  quantity: number;
}
