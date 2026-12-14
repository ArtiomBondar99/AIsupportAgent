import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateOrderDto } from './dto/create-order.dto.js';

@Injectable()
export class OrdersService {
  private readonly orders = [
    { id: '123', status: 'SHIPPED', total: 250 },
    { id: '456', status: 'DELAYED', total: 400 },
  ];

  findAll() {
    return this.orders;
  }

  findOne(id: string) {
    const order = this.orders.find(
      (order) => order.id === id,
    );

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return order;
  }

  create(createOrderDto: CreateOrderDto) {
    const existingOrder = this.orders.find(
      (order) => order.id === createOrderDto.id,
    );

    if (existingOrder) {
      throw new ConflictException('Order already exists');
    }

    const newOrder = {
      id: createOrderDto.id,
      status: createOrderDto.status,
      total: createOrderDto.total,
    };

    this.orders.push(newOrder);

    return newOrder;
  }
}
