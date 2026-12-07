import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { PackagesService } from './packages.service';
import { CreatePackageDto } from './create-package.dto';
import { CreateFlightDto } from './create-flight.dto';
import { CreateHotelDto } from './create-hotel.dto';
import { CreateServiceDto } from './create-service.dto';
import { AuthGuard } from '@nestjs/passport';

@UseGuards(AuthGuard('jwt'))
@Controller('packages')
export class PackagesController {
  constructor(private readonly packagesService: PackagesService) {}

  @Post() create(@Body() dto: CreatePackageDto) { return this.packagesService.create(dto); }
  @Get() findAll() { return this.packagesService.findAll(); }
  @Get(':id') findOne(@Param('id') id: string) { return this.packagesService.findOne(id); }
  @Patch(':id') update(@Param('id') id: string, @Body() dto: Partial<CreatePackageDto>) { return this.packagesService.update(id, dto); }
  @Delete(':id') remove(@Param('id') id: string) { return this.packagesService.remove(id); }

  @Post(':id/flights') addFlight(@Param('id') id: string, @Body() dto: CreateFlightDto) { return this.packagesService.addFlight(id, dto); }
  @Delete('flights/:flightId') removeFlight(@Param('flightId') flightId: string) { return this.packagesService.removeFlight(flightId); }

  @Post(':id/hotels') addHotel(@Param('id') id: string, @Body() dto: CreateHotelDto) { return this.packagesService.addHotel(id, dto); }
  @Delete('hotels/:hotelId') removeHotel(@Param('hotelId') hotelId: string) { return this.packagesService.removeHotel(hotelId); }

  @Post(':id/services') addService(@Param('id') id: string, @Body() dto: CreateServiceDto) { return this.packagesService.addService(id, dto); }
  @Delete('services/:serviceId') removeService(@Param('serviceId') serviceId: string) { return this.packagesService.removeService(serviceId); }
}
