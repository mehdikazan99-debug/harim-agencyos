import { IsString, IsEnum, IsInt, IsNumber, Min, IsOptional } from 'class-validator';
import { PackageTier, CitySequence } from '../../generated/client';

export class CreatePackageDto {
  @IsString()
  code!: string;

  @IsString()
  title!: string;

  @IsEnum(PackageTier)
  tier!: PackageTier;

  @IsEnum(CitySequence)
  citySequence!: CitySequence;

  @IsInt()
  @Min(1)
  targetPax!: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  marginPct?: number;
}
