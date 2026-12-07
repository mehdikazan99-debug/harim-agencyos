import { IsEmail, IsString, MinLength, IsEnum } from 'class-validator';
import { Role } from '../../generated/client';

export class RegisterDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(6)
  password!: string;

  @IsString()
  fullName!: string;

  @IsEnum(Role)
  role!: Role;
}