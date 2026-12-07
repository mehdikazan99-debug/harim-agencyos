import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PricingService {
  constructor(private prisma: PrismaService) {}

  async computePricing(packageId: string, customMargins?: any) {
    // 1. Fetch package with all related costs
    const pkg = await this.prisma.package.findUnique({
      where: { id: packageId },
      include: {
        flights: true,
        hotelLegs: true,
        services: true,
        guideLinks: true,
      },
    });

    if (!pkg) throw new NotFoundException('Package not found');

    // 2. Sum up Direct Costs (Per Person)
    let directCostPerPerson = 0;
    
    pkg.flights.forEach(f => {
      // Assuming baseTicketCost is per person
      directCostPerPerson += Number(f.baseTicketCost); 
    });

    pkg.services.forEach(s => {
      if (s.type === 'DIRECT' && s.perPerson) {
        directCostPerPerson += Number(s.cost);
      }
    });

    // 3. Sum up Group Overhead (Divided by targetPax)
    let groupOverhead = 0;
    pkg.services.forEach(s => {
      if (s.type === 'GROUP_OVERHEAD') {
        groupOverhead += Number(s.cost);
      }
    });

    pkg.guideLinks.forEach(g => {
      if (g.agreedRate) {
         groupOverhead += Number(g.agreedRate);
      }
    });

    const overheadPerPerson = groupOverhead / (pkg.targetPax || 1);

    // 4. Calculate Hotel Costs per Room Type
    // Divisors: QUAD=4, TRIPLE=3, DOUBLE=2, SINGLE=1
    const roomCosts = { QUAD: 0, TRIPLE: 0, DOUBLE: 0, SINGLE: 0 };
    const divisors = { QUAD: 4, TRIPLE: 3, DOUBLE: 2, SINGLE: 1 };

    pkg.hotelLegs.forEach(leg => {
      const legTotal = Number(leg.roomRate) * leg.nights;
      
      roomCosts.QUAD += legTotal / divisors.QUAD;
      roomCosts.TRIPLE += legTotal / divisors.TRIPLE;
      roomCosts.DOUBLE += legTotal / divisors.DOUBLE;
      roomCosts.SINGLE += legTotal / divisors.SINGLE;
    });

    // 5. Compute Final Net and Sell Prices per Room
    const margins = customMargins || {
      QUAD: Number(pkg.marginPct),
      TRIPLE: Number(pkg.marginPct),
      DOUBLE: Number(pkg.marginPct),
      SINGLE: Number(pkg.marginPct),
    };

    const calculateSell = (net: number, margin: number) => {
      // Margin is applied as a percentage
      return net * (1 + margin / 100);
    };

    const result = {
      QUAD: {
        net: directCostPerPerson + overheadPerPerson + roomCosts.QUAD,
        margin: margins.QUAD,
        sell: calculateSell(directCostPerPerson + overheadPerPerson + roomCosts.QUAD, margins.QUAD)
      },
      TRIPLE: {
        net: directCostPerPerson + overheadPerPerson + roomCosts.TRIPLE,
        margin: margins.TRIPLE,
        sell: calculateSell(directCostPerPerson + overheadPerPerson + roomCosts.TRIPLE, margins.TRIPLE)
      },
      DOUBLE: {
        net: directCostPerPerson + overheadPerPerson + roomCosts.DOUBLE,
        margin: margins.DOUBLE,
        sell: calculateSell(directCostPerPerson + overheadPerPerson + roomCosts.DOUBLE, margins.DOUBLE)
      },
      SINGLE: {
        net: directCostPerPerson + overheadPerPerson + roomCosts.SINGLE,
        margin: margins.SINGLE,
        sell: calculateSell(directCostPerPerson + overheadPerPerson + roomCosts.SINGLE, margins.SINGLE)
      },
    };

    return result;
  }
}
