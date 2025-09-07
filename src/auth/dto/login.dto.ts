import { IsPhoneNumber, IsString, MinLength } from 'class-validator';

export class LoginDto {
  @IsPhoneNumber("SA")
  phone: string;

  @IsString()
  @MinLength(8)
  password: string;
}
