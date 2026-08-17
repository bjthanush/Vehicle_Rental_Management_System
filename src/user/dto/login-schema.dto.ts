import { IsEmail, IsString, MinLength } from 'class-validator';

export class loginSchemaDto {
    @IsEmail({}, {message: 'Invaild Email address'})
    email!: string;

    @IsString()
    @MinLength(3, { message: 'Password must be at least 3 characters long' })
    password!: string;

}