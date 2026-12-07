import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { CreateVaultBookingDto } from './create-booking.dto';
import { AuthGuard } from '@nestjs/passport';

@UseGuards(AuthGuard('jwt'))
@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post('vault')
  createVaultBooking(@Body() dto: CreateVaultBookingDto) {
    return this.bookingsService.createVaultBooking(dto);
  }

  @Get('package/:packageId')
  findAllByPackage(@Param('packageId') packageId: string) {
    return this.bookingsService.findAllByPackage(packageId);
  }
}
