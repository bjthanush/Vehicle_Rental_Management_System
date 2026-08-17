import { Column, Entity, JoinColumn, OneToMany, PrimaryColumn } from "typeorm";
import { userDetails } from "./user.entity";

@Entity('role_details')
export class roleDetails {
    @PrimaryColumn({name:'role_id'})
    roleId: number;

    @Column({ name: 'r_name' })
    rName: string;

    @OneToMany(()=>userDetails, (user)=>user.role)
    users!: userDetails[];

}