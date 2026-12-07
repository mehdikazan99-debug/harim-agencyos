import { Controller, Post, Param, Body, UseGuards } from '@nestjs/common';
import { PricingService } from './pricing.service';
import { AuthGuard } from '@nestjs/passport';

@UseGuards(AuthGuard('jwt'))
@Controller('pricing')
export class PricingController {
  constructor(private readonly pricingService: PricingService) {}

  @Post('compute/:packageId')
  compute(@Param('packageId') packageId: string, @Body() customMargins?: any) {
    return this.pricingService.computePricing(packageId, customMargins);
  }
}
