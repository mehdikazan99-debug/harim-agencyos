import { IsString, IsNumber, IsInt, IsOptional } from 'class-validator';

export class CreateHotelDto {
  @IsString() city!: string;
  @IsString() hotelName!: string;
  @IsInt() nights!: number;
  @IsNumber() roomRate!: number;
  @IsOptional() @IsString() currency?: string;
  @IsOptional() @IsInt() starRating?: number;
  @IsOptional() @IsInt() orderIndex?: number;
  @IsOptional() @IsString() quoteStatus?: string;
}