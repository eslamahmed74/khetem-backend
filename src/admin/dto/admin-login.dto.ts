import { IsNotEmpty, IsString } from "class-validator";

export class AdminLoginDto {

    @IsNotEmpty()
    @IsString()
    userName:string;


    @IsNotEmpty()
    password:string;
}