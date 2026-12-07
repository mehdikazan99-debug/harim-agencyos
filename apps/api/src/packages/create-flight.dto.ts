import { IsString, IsNumber, IsDateString, IsOptional } from 'class-validator';

export class CreateFlightDto {
  @IsString() airline!: string;
  @IsString() routeFrom!: string;
  @IsString() routeTo!: string;
  @IsDateString() departDate!: string;
  @IsDateString() returnDate!: string;
  @IsNumber() baseTicketCost!: number;
  @IsOptional() @IsString() currency?: string;
}
