import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, } from "typeorm";
import { userDetails } from "./user.entity";

@Entity('user_auth')
export class refreshTokenDetails {

  @PrimaryGeneratedColumn({name: 'ref_id'})
  refId: number
    
  @Column({name: 'u_id'})
  uId: number

  @Column({ name: 'ref_token' })
  refeshToken!: string;

  @Column({name: 'is_active', default: true})
  isActive: boolean;

  @ManyToOne(()=>userDetails, (user)=>user.refToken)
  @JoinColumn({ name: 'u_id' })
  user!: userDetails;
}