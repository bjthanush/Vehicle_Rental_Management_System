import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { signupSchemaDto } from './dto/signup-schema.dto';
import { userDetails } from '../utils/entities/user.entity';
import { DataSource, Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { loginSchemaDto } from './dto/login-schema.dto';
import { ConfigService } from '@nestjs/config';
import { userCred } from '../utils/entities/cred.entity';
import { refreshTokenDetails } from '../utils/entities/refresh.entity';
import { bcryptHash, bcryptVerify } from './utils/bcrypt.control';
import { ApiResponse } from '../comman/api-response';

@Injectable()
export class UserService {
  constructor( 
    private dataSource: DataSource, //for entity operations
    private configService: ConfigService, // to use .env
    private jwt: JwtService // for jwt operations
  ){}

  async signup(signupDetails : signupSchemaDto){
    const {email, password, name} = signupDetails;
    const defaultRole: number = 4 ;

    const userRepo = this.dataSource.getRepository(userDetails);
    const credRepo = this.dataSource.getRepository(userCred);

    const user = await userRepo.findOne({
      where: {uEmail: email, isActive: true},
      relations: ['userCred'],
    });
    
    if(user) {
      throw new BadRequestException('Email already Exist');
    }

    const hashedpwd = await bcryptHash(password, Number(this.configService.get<number>('SALT_VALUE')))

    const newUser = await userRepo.save(
      userRepo.create({
        uEmail:email, 
        uName:name, 
        role:{ roleId: defaultRole} as any,
      })
    )

    await credRepo.save({
      uId: newUser.uId, 
      uPassword: hashedpwd
    });

    return newUser;
  }


  async login(loginDetails: loginSchemaDto) {
    const {email, password} = loginDetails;

    const userRepo = this.dataSource.getRepository(userDetails);
    const refreshRepo = this.dataSource.getRepository(refreshTokenDetails);

    const user = await userRepo.findOne({
      where: {uEmail: email, isActive: true},
      relations:['userCred', 'role']
    });

    if(!user) {
      throw new BadRequestException('Invalid email or password'); 
    }

    const isMatch = await bcryptVerify(password, user.userCred?.uPassword);

    if(!isMatch) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const payload = {
      uId:user.uId,
      roleId:user.role.roleId
    }
    
    const authToken = await this.jwt.signAsync(payload);

    const refToken = await this.jwt.signAsync(payload, {
      secret: this.configService.get<string>('REF_SECRET_KEY'),
      expiresIn: '7d'
    });

    await refreshRepo.save({
      uId: user.uId, 
      refeshToken: refToken
    });

    return {
      authToken: authToken,
      refToken: refToken
    };
  }

  async refreshToken(refToken:string) {
    if(!refToken){
      throw new BadRequestException('Refresh Token not Avaiable');
    }

    try{
      const payload = await this.jwt.verify(refToken, {secret: this.configService.get<string>('REF_SECRET_KEY')});

      const {uId , roleId} = payload;

      const refreshRepo = this.dataSource.getRepository(refreshTokenDetails);

      const oldTokenData = await refreshRepo.findOne({
        where:{
          refeshToken:refToken,
          isActive: true
        }});
      if(!oldTokenData){
        throw new BadRequestException('Refresh Token Unavailable / Logging Again');
      }

      oldTokenData.isActive = false ;
      await refreshRepo.save(oldTokenData);

      const newPayload = {
        uId:uId,
        roleId:roleId
      }

      const newAuthToken = await this.jwt.signAsync(newPayload);

      const newRefToken = await this.jwt.signAsync(newPayload, {
        secret: this.configService.get<string>('REF_SECRET_KEY'),
        expiresIn: '7d'
      });

      await refreshRepo.save({
        uId: uId, 
        refeshToken: refToken
      });

      return {
        authToken: newAuthToken,
        refToken: newRefToken
      }

    }
    catch (err){
      console.log(err);
      throw new BadRequestException(err)
    }

  }

  async logout(id: number, refToken:string) {
    if(!refToken){
      throw new BadRequestException('Refresh Token not Avaiable');
    }

    try{
      await this.jwt.verify(refToken, {secret: this.configService.get<string>('REF_SECRET_KEY')});

      const refreshRepo = this.dataSource.getRepository(refreshTokenDetails);

      const oldTokenData = await refreshRepo.findOne({
        where:{
          refeshToken:refToken,
          isActive: true
        }});
      if(!oldTokenData){
        throw new BadRequestException('Refresh Token Unavailable / Logging Again');
      }

      if(id !== oldTokenData.uId){
        throw new BadRequestException('Invaild User Access');
      }

      oldTokenData.isActive = false ;
      await refreshRepo.save(oldTokenData);

      return {
        message:'logged Out successful '
      }

    }
    catch (err){
      console.log(err);
      throw new BadRequestException('Invaild Data')
    }

  }

  async testing(){
    const userCred = await this.dataSource.getRepository(userDetails).findOne({
      where: {uId: 8},
      relations:['userCred', 'role']
    });
    return new ApiResponse(userCred, 'Testing Message', 202)
  }
}