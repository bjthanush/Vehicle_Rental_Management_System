import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Request, Res, UploadedFile, UseGuards, UseInterceptors, UsePipes } from '@nestjs/common';
import { AuthGuard } from '../utils/guards/auth.guard';
import { VehicleService } from './vehicle.service';
import { createVehicleDto } from './dto/create-vehicle.dto';
import { Roles } from '../utils/decorators/role.decorator';
import { RolesGuard } from '../utils/guards/role.guard';
import { FileInterceptor } from '@nestjs/platform-express';
import * as express from 'express';
import { importExcelVaildationPipe } from './pipes/import-validation.pipe';
import { createVehicleRoles, deleteVehicleRoles, displayAccountRoles, exportVehicleRoles, updateVehicleRoles } from '../utils/enum/roles.enum';

@Controller('vehicles')
export class VehicleController {
  constructor(private readonly vehicleService: VehicleService) {}

  @UseGuards(AuthGuard, RolesGuard)
  @Roles(...displayAccountRoles)
  @Get('available')
  async availabelVehicle(){
    return await this.vehicleService.availabelVehicle();
  }

  @UseGuards(AuthGuard, RolesGuard)
  @Roles(...displayAccountRoles)
  @Get()
  async displayVehicle(){
    return await this.vehicleService.displayVehicle();
  }

  @UseGuards(AuthGuard, RolesGuard)
  @Roles(...exportVehicleRoles)
  @Get('out')
  async rentedOutVehicles(){
    return await this.vehicleService.rentedOutVehicles();
  }

  @UseGuards(AuthGuard)
  @Get(':id/bookings')
  async showBookingVehicles(@Param('id') id: number, @Query('from') fromDate: string, @Query('to') toDate: string){
    return await this.vehicleService.showBooking(id, fromDate, toDate);
  }

  @UseGuards(AuthGuard, RolesGuard)
  @Roles(...exportVehicleRoles)
  @Get('export')
  async exportVehicle(@Res() res: express.Response){
    const buffer = await this.vehicleService.exportVehicle();
    res.header('Content-Disposition', 'attachment; filename=vehicles_export.xlsx');
    res.type('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');

    return res.send(buffer);
  }

  @UseGuards(AuthGuard, RolesGuard)
  @Roles(...createVehicleRoles)
  @Post()
  async createVehicle(@Body() reqBody: createVehicleDto){
    return await this.vehicleService.createVehicle(reqBody);
  }

  @UseGuards(AuthGuard, RolesGuard)
  @Roles(...updateVehicleRoles)
  @Patch(':id')
  async updateVehicle(@Param('id') id : number,@Body() reqBody: createVehicleDto){
    return await this.vehicleService.updateVehicle(id,reqBody);
  }

  @UseGuards(AuthGuard, RolesGuard)
  @Roles(...deleteVehicleRoles)
  @Delete(':id')
  async deleteVehicle(@Param('id') id : number){
    return await this.vehicleService.deleteVehicle(id);
  }

  @UseGuards(AuthGuard)
  @Post('import')
  @UseInterceptors(FileInterceptor('file'))
  async importVehicle(@UploadedFile(importExcelVaildationPipe) vaildatedVehicles: createVehicleDto){
    return await this.vehicleService.importVehicle(vaildatedVehicles);
  }

}   
