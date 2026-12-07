import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateVaultBookingDto } from './create-booking.dto';

@Injectable()
export class BookingsService {
  constructor(private prisma: PrismaService) {}

  async createVaultBooking(data: CreateVaultBookingDto) {
    const pkg = await this.prisma.package.findUnique({ where: { id: data.packageId }});
    if (!pkg) throw new NotFoundException('Package not found');

    const code = 'BKG-' + Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    const names = data.name.split(' ');

    return this.prisma.booking.create({
      data: {
        code,
        departureId: data.packageId, // Linking booking directly to package for now
        customerFirst: names[0] || data.name,
        customerLast: names.slice(1).join(' ') || '',
        phone: data.phone,
        passengerCount: 1,
        roomType: data.roomType as any,
        totalAmount: data.totalAmount,
        depositRequired: data.totalAmount * 0.3,
        amountPaid: data.amountPaid,
        status: data.amountPaid >= data.totalAmount ? 'FULLY_PAID' : 'PENDING_PAYMENT',
        passengers: {
          create: {
            firstName: names[0] || data.name,
            lastName: names.slice(1).join(' ') || '',
            passportNo: data.passportNo,
            nationality: 'TR',
            visaStatus: 'DOCS_PENDING'
          }
        }
      },
      include: { passengers: true }
    });
  }

  async findAllByPackage(packageId: string) {
    return this.prisma.booking.findMany({
      where: { departureId: packageId },
      include: { passengers: true },
      orderBy: { createdAt: 'desc' }
    });
  }
}
