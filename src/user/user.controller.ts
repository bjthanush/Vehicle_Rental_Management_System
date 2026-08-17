import { Body, Controller, Get, Post, Req, UseGuards, UsePipes } from '@nestjs/common';
import { UserService } from './user.service';
import { signupSchemaDto } from './dto/signup-schema.dto';
import { loginSchemaDto } from './dto/login-schema.dto';
import { AuthGuard } from '../utils/guards/auth.guard';
import { User } from '../utils/decorators/users.decorator';
import { ApiResponse } from '../comman/api-response';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post('signup')
  async signupUser(@Body() signupDto: signupSchemaDto){
    const result =  await this.userService.signup(signupDto);
    return new ApiResponse(result, 'Signup successful', 200);
  }

  @Post('login')
  async loginUser(@Body() loginDto: loginSchemaDto){
    const result = await this.userService.login(loginDto);
    return new ApiResponse(result, 'Login successful', 200);
  }

  @UseGuards(AuthGuard)
  @Post('logout')
  async logoutUser(@User('uId') uId: number, @Body('refreshToken') refreshToken: string){
    const result = await this.userService.logout(uId ,refreshToken);
    return new ApiResponse(result, 'Logout successful', 200);
  }

  @Post('refresh')
  async refreshToken(@Body('refreshToken') refreshToken: string){
    const result =  await this.userService.refreshToken(refreshToken);
    return new ApiResponse(result, 'Refresh Token Generated', 200);
  }

  @Get('test')
  async testingFunction(){
    return await this.userService.testing();
  }
}   
