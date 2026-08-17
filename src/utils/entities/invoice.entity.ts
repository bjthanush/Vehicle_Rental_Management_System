import { Column, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn } from "typeorm";
import { bookingDetails } from "./booking.entity";

@Entity('invoice_details')
export class invoiceDetails {
  @PrimaryGeneratedColumn({ name: 'i_id' })
  iId!: number;

  @OneToOne(() => bookingDetails, (booking)=> booking.invoice)
  @JoinColumn({name: 'b_id', referencedColumnName: 'bId'})
  booking: bookingDetails;

  @Column({ name: 'total_dis' })
  totalDistance: number;

  @Column({ name: 'amount' })
  amount: number;

  @Column({ name: 'date'})
  date: string

  @Column({ name: 'is_active', default: true})
  isActive: boolean

}