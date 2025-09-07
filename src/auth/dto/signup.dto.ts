import { IsEmail, IsNotEmpty, IsPhoneNumber, IsString, MinLength } from 'class-validator';

export class SignupDto {
  @IsPhoneNumber("SA")
  phone: string;

  @IsString()
  @IsNotEmpty()
  name:string;

  @IsString()
  @MinLength(8)
  password: string;
}
