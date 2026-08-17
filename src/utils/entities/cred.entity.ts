import { Column, Entity, JoinColumn, OneToOne, PrimaryColumn } from "typeorm";
import { userDetails } from "./user.entity";

@Entity('user_cred')
export class userCred {
  @PrimaryColumn({ name: 'u_id' })
  uId!: number;

  @Column({ name: 'u_password' })
  uPassword!: string;

  @OneToOne(() => userDetails, (user)=> user.userCred)
  @JoinColumn({name: 'u_id', referencedColumnName: 'uId'})
  user!: userDetails;
}