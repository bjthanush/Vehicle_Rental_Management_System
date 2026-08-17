import { Transform } from 'class-transformer';
import { IsEmail, IsString, MinLength } from 'class-validator';

export class signupSchemaDto {
    @IsEmail({}, {message: 'Invaild Email address'})
    @Transform(({value}) => value?.toLowerCase().trim())    
    email!: string;

    @IsString()
    @MinLength(3, { message: 'Password must be at least 3 characters long' })
    password!: string;

    @IsString()
    @MinLength(3, { message: 'Name must be at least 3 characters long' })
    name!: string;

}