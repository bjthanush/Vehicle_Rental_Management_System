import { IsBoolean, IsEmail, IsInt, IsOptional, IsString, MinLength } from 'class-validator';

export class createVehicleDto {

    @IsString()
    @MinLength(3, { message: 'Model must be at least 3 characters long' })
    model!: string;

    @IsString()
    @MinLength(4, { message: 'Plate must be at least 4 characters long' })
    plate!: string;

    @IsInt()
    ratePerDay!: number;

    @IsString()//
    status!: string;

    @IsOptional()
    @IsBoolean()
    isActive!: Boolean

}