import { Column, Entity, JoinColumn, ManyToOne, OneToMany, OneToOne, PrimaryGeneratedColumn } from "typeorm";
import { userCred } from "./cred.entity";
import { roleDetails } from "./role.entity";
import { bookingDetails } from "./booking.entity";
import { refreshTokenDetails } from "./refresh.entity";

@Entity('user_details')
export class userDetails {
  @PrimaryGeneratedColumn({ name: 'u_id' })
  uId!: number;

  @Column({ name: 'u_name'})
  uName: string;

  @Column({ name: 'u_email' })
  uEmail!: string;

  @ManyToOne(()=>roleDetails, (role) => role.users)
  @JoinColumn({ name: 'role_id' })
  role: roleDetails;

  @Column({ name: 'isActive', default: true })
  isActive!: boolean;

  @OneToOne(()=> userCred, (cred) => cred.user)
  userCred!: userCred

  @OneToMany(()=>bookingDetails, (booking)=>booking.vehicle)
  booking: bookingDetails[];

  @OneToMany(()=>refreshTokenDetails, (refToken)=>refToken.user)
  refToken: refreshTokenDetails[];
}