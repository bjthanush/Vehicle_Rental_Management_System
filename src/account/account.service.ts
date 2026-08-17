import { BadRequestException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { userDetails } from "../utils/entities/user.entity";
import { updateAccountDto } from './dto/update-account.dto';
import * as bcrypt from 'bcrypt'
import { ConfigService } from '@nestjs/config';
import { createAccountDto } from './dto/create-account.dto';
import { userCred } from '../utils/entities/cred.entity';
import { bcryptHash } from '../user/utils/bcrypt.control';

@Injectable()
export class AccountService {
  constructor( 
      private configService: ConfigService,
      private dataSource: DataSource,
  ){}

  async displayOne(id :number){
    const user = await this.dataSource.getRepository(userDetails).findOne({ 
        where: {uId: id},
        relations:['role', 'userCred'],
    });

    if(!user){
        throw new NotFoundException(`User ID${id} Not found`);
    }
    return user;
  }


  async updateAccount(id: number, updateBody: updateAccountDto){

    const {name, email}= updateBody;

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try{
        const user = await this.displayOne(id);

        if(!user){
            throw new NotFoundException(`User ID${id} Not found`);
        }
        user.uName = name;
        user.uEmail = email;
        if(updateBody.password){
            const hashedpwd = await bcrypt.hash(updateBody.password, Number(this.configService.get<number>('SALT_VALUE')));
            user.userCred.uPassword = hashedpwd;
            await queryRunner.manager.save(user.userCred);
        }
        await queryRunner.manager.save(user);
        await queryRunner.commitTransaction();

        return { message: 'Updated Successful'};
    }catch(error){
        await queryRunner.rollbackTransaction();
        console.log(error);
        throw new BadRequestException(error);
    } finally {
        await queryRunner.release()
    }
  }

  async createAccount(createBody: createAccountDto){
    const {email, password, name, roleId} = createBody

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try{
        const userExisting = await queryRunner.manager.findOne(userDetails, {
            where: {uEmail: email}
        });
        if(userExisting){
            throw new BadRequestException('Email already Exist');
        }
        const newUser = await queryRunner.manager.create(userDetails, {
            uName: name,
            uEmail: email,
            role: {roleId: roleId}
        })
        const userValues = await queryRunner.manager.save(newUser);
        const hashedpwd = await bcryptHash(password, Number(this.configService.get<number>('SALT_VALUE')));
        
        await queryRunner.manager.insert(userCred, {
            uId: userValues.uId,
            uPassword: hashedpwd
        })
        await queryRunner.commitTransaction();

        return { message: 'Created Successful'};
    }catch(error){
        await queryRunner.rollbackTransaction();
        console.log(error);
        throw new BadRequestException(error);
    } finally {
        await queryRunner.release()
    }
  }

  async deleteAccount(id: number){

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try{
        const userExisting = await this.displayOne(id);
        if(!userExisting){
            throw new NotFoundException('User Invaild');
        }

        await queryRunner.manager.update(userDetails, id, {isActive: false});
        
        await queryRunner.commitTransaction();

        return { message: 'Deleted Successful'};
    }catch(error){
        await queryRunner.rollbackTransaction();
        console.log(error);
        throw new BadRequestException(error);
    } finally {
        await queryRunner.release()
    }
  }

}