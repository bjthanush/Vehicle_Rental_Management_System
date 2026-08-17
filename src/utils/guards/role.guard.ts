import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { AccountService } from "../../account/account.service";

@Injectable()
export class RolesGuard implements CanActivate{
    constructor(
        private reflector: Reflector,
        private accountService : AccountService
        
    ){}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const correctRole = this.reflector.get<number[]>('roles', context.getHandler());
        
        if(!correctRole){
            return true;
        }

        const request = context.switchToHttp().getRequest();
        const userData = await this.accountService.displayOne(request.user.uId);
        return correctRole.includes(userData.role.roleId);
    }
}