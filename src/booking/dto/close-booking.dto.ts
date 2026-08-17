import { IsNumber, IsOptional, ValidateIf } from "class-validator";

export class closeBookingDto {
    
    @IsNumber()
    odometerClose: number;

    @ValidateIf(o => o.type !== 'damage')
    @IsOptional()
    @IsNumber()
    discount: number;

    @ValidateIf(o => o.type !== 'discount')
    @IsOptional()
    @IsNumber()
    damage: number;

}