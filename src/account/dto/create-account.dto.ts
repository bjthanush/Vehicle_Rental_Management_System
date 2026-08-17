import { IsEmail, IsInt, IsOptional, IsString, MinLength } from 'class-validator';

export class createAccountDto {
    @IsEmail({}, {message: 'Invaild Email address'})
    email!: string;

    @IsString()
    @MinLength(3, { message: 'Password must be at least 3 characters long' })
    password!: string;

    @IsString()
    @MinLength(3, { message: 'Name must be at least 3 characters long' })
    name!: string;

    @IsInt()
    roleId!: number;

}