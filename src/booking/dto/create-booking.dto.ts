import { IsDateString, IsIn, IsNumber, IsOptional } from "class-validator";

export class createBookingDto {
    @IsNumber()
    vid: number;

    @IsDateString()
    startDate: string;

    @IsDateString()
    endDate: string;

    @IsOptional()
    @IsIn(['booked', 'cancelled', 'pending', 'completed'])
    status : string
}