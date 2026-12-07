import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePackageDto } from './create-package.dto';
import { CreateFlightDto } from './create-flight.dto';
import { CreateHotelDto } from './create-hotel.dto';
import { CreateServiceDto } from './create-service.dto';

@Injectable()
export class PackagesService {
  constructor(private prisma: PrismaService) {}

  async create(data: CreatePackageDto) { 
    return this.prisma.package.create({ 
      data: { ...data, marginPct: data.marginPct || 0 } 
    }); 
  }

  async findAll() {
    return this.prisma.package.findMany({ orderBy: { createdAt: 'desc' } });
  }

  async findOne(id: string) {
    const pkg = await this.prisma.package.findUnique({
      where: { id },
      include: { flights: true, hotelLegs: true, services: true, pricing: true, guideLinks: true },
    });
    if (!pkg) throw new NotFoundException('Package not found');
    return pkg;
  }

  async update(id: string, data: Partial<CreatePackageDto>) {
    await this.findOne(id);
    return this.prisma.package.update({ where: { id }, data });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.package.delete({ where: { id } });
  }

  async addFlight(packageId: string, data: CreateFlightDto) {
    await this.findOne(packageId);
    return this.prisma.packageFlight.create({
      data: { ...data, packageId, departDate: new Date(data.departDate), returnDate: new Date(data.returnDate) },
    });
  }
  async removeFlight(id: string) { return this.prisma.packageFlight.delete({ where: { id } }); }

  async addHotel(packageId: string, data: CreateHotelDto) {
    await this.findOne(packageId);
    return this.prisma.packageHotelLeg.create({ data: { ...data, packageId } });
  }
  async removeHotel(id: string) { return this.prisma.packageHotelLeg.delete({ where: { id } }); }

  async addService(packageId: string, data: CreateServiceDto) {
    await this.findOne(packageId);
    return this.prisma.packageService.create({ data: { ...data, packageId } });
  }
  async removeService(id: string) { return this.prisma.packageService.delete({ where: { id } }); }
}
