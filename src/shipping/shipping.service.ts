
import { Injectable, NotFoundException } from '@nestjs/common';

@Injectable()
export class ShippingService {
  private readonly shipments = [
    {
      orderId: '123',
      status: 'IN_TRANSIT',
      estimatedDelivery: '2026-12-14',
      reason: null,
    },
    {
      orderId: '456',
      status: 'DELAYED',
      estimatedDelivery: null,
      reason: 'Delivery carrier delay',
    },
  ];

  findByOrderId(orderId: string) {
    const shipment = this.shipments.find(
      (item) => item.orderId === orderId,
    );

    if (!shipment) {
      throw new NotFoundException('Shipment not found');
    }

    return shipment;
  }
}
