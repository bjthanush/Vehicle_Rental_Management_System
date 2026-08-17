import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthGuard implements CanActivate {
    constructor(private jwt: JwtService){}
    async canActivate( context: ExecutionContext, ): Promise<boolean>{
        const reqBody = context.switchToHttp().getRequest();
        const token = reqBody.headers.authorization;

        if(!token){
            return false;
        }

        try{
            const payload = await this.jwt.verify(token, {secret: process.env.JWT_SECRET_KEY});
            reqBody['user']= payload;
            return true;
        } catch(error) {
            console.log(error)
            return false;
        }
  }
}