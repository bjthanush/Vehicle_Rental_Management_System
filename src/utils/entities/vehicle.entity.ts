import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { bookingDetails } from "./booking.entity";

@Entity('vehicle_details')
export class vehicleDetails{
    @PrimaryGeneratedColumn({ name: 'v_id' })
    vId: number;

    @Column({ name: 'model' })
    vModel: string;

    @Column({ name: 'plate' })
    vPlate: string;

    @Column({ name: 'ratePerDay'})
    vRatePerDay: number;

    @Column({ name: 'status'}) //enum
    vStatus: string;

    @Column({ name: 'is_active', default: true })
    isActive!: boolean;

    @OneToMany(()=>bookingDetails, (booking)=>booking.vehicle)
    booking: bookingDetails[];
}