import { IsString, IsNumber, IsEnum, IsBoolean, IsOptional } from 'class-validator';
import { ServiceType } from '../../generated/client';

export class CreateServiceDto {
  @IsString() name!: string;
  @IsEnum(ServiceType) type!: ServiceType;
  @IsNumber() cost!: number;
  @IsOptional() @IsString() currency?: string;
  @IsOptional() @IsBoolean() perPerson?: boolean;
  @IsOptional() @IsString() quoteStatus?: string;
  @IsOptional() @IsString() linkedDay?: string;
  @IsOptional() @IsString() itineraryStep?: string;
  @IsOptional() @IsString() category?: string;
}