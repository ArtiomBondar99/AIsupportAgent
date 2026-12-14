import {
  IsString,
  IsNotEmpty,
  IsNumber,
  Min,
  IsIn,
} from 'class-validator';

export class CreateOrderDto {
  @IsString()
  @IsNotEmpty()
  id!: string;

  @IsString()
  @IsIn(['PENDING', 'SHIPPED', 'DELAYED'])
  status!: string;

  @IsNumber()
  @Min(0)
  total!: number;
}
