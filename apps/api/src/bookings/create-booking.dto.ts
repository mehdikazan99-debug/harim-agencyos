import { IsString, IsNumber, IsOptional } from 'class-validator';

export class CreateVaultBookingDto {
  @IsString() packageId!: string;
  @IsString() name!: string;
  @IsString() tcKimlik!: string;
  @IsString() passportNo!: string;
  @IsString() phone!: string;
  @IsString() roomType!: string;
  @IsNumber() totalAmount!: number;
  @IsNumber() amountPaid!: number;
}
