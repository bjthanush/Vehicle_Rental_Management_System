import { Column, Entity, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn } from "typeorm";
import { vehicleDetails } from "./vehicle.entity";
import { userDetails } from "./user.entity";
import { invoiceDetails } from "./invoice.entity";

@Entity('booking_details')
export class bookingDetails{
    @PrimaryGeneratedColumn({name: 'b_id'})
    bId : number;

    @ManyToOne(()=>vehicleDetails, (vehicle)=>vehicle.booking)
    @JoinColumn({name : 'v_id'})
    vehicle: vehicleDetails;

    @ManyToOne(()=>userDetails, (user)=>user.booking)
    @JoinColumn({name : 'u_id'})
    user: userDetails;

    @Column({name: 'start_date'})
    bStartDate : string;

    @Column({name: 'end_date'})
    bEndDate : string;

    @Column({name: 'odo_start'})//
    bOdometerStart : number;

    @Column({name: 'odo_end'})//
    bOdometerEnd : number;

    @Column({name: 'status'})
    bStatus: string

    @Column({name: 'is_active', default: true})
    isActive: boolean

    @OneToOne(()=> invoiceDetails, (invoice) => invoice.booking)
    invoice: invoiceDetails
}