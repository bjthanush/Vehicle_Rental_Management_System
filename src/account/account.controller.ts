import { BadRequestException, Body, Controller, Delete, Get, Param, Patch, Post, Req, Request, UseGuards, UsePipes } from '@nestjs/common';
import { AuthGuard } from '../utils/guards/auth.guard';
import { AccountService } from './account.service';
import { updateAccountDto } from './dto/update-account.dto';
import { Roles } from '../utils/decorators/role.decorator';
import { RolesGuard } from '../utils/guards/role.guard';
import type { reqBodyWithUser } from '../types/account.interface';
import { createAccountRoles, deleteAccountPrivilege, displayAccountRoles, updateAccountPrivilege } from '../utils/enum/roles.enum';
import { User } from '../utils/decorators/users.decorator';

@Controller('account')
export class AccountController {
  constructor(private readonly accountService: AccountService) {}

  @UseGuards(AuthGuard)
  @Get('me')
  async displayMe(@Request() req: reqBodyWithUser){
    return await this.accountService.displayOne(req.user.uId);
  }

  @UseGuards(AuthGuard, RolesGuard)
  @Roles(...displayAccountRoles)
  @Get(':id')
  async displayOne(@Param('id') id: number){
    return await this.accountService.displayOne(id);
  }

  @UseGuards(AuthGuard, RolesGuard)
  @Roles(...createAccountRoles)
  @Post()
  async createAccount(@Body() reqBody : updateAccountDto){
    return await this.accountService.createAccount(reqBody);
  }

  @UseGuards(AuthGuard)
  @Patch(':id')
  async updateAccount(@Param('id') id: number, @User('uId') uId: number, @User('roleId') roleId: number, @Body() reqBody : updateAccountDto){
    if(!(uId === id) && !updateAccountPrivilege.includes(roleId)){
      throw new BadRequestException('Update Operation Denied')
    }
    return await this.accountService.updateAccount(id, reqBody);
  }

  @UseGuards(AuthGuard)
  @Delete(':id')
  async deleteAccount(@Param('id') id: number, @User('uId') uId: number, @User('roleId') roleId: number){
    if(!(uId === id) && !deleteAccountPrivilege.includes(roleId)){
      throw new BadRequestException('Update Operation Denied')
    }
    return await this.accountService.deleteAccount(id);
  }

}   
