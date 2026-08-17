import { BadRequestException, Body, Controller, Delete, Get, Param, Patch, Post, Query, Req, Request, Res, UseGuards, UsePipes } from '@nestjs/common';
import { BookingService } from './booking.service';
import { AuthGuard } from '../utils/guards/auth.guard';
import { createBookingDto } from './dto/create-booking.dto';
import { RolesGuard } from '../utils/guards/role.guard';
import { User } from '../utils/decorators/users.decorator';
import { closeBookingDto } from './dto/close-booking.dto';
import * as express from 'express';

@Controller('bookings')
export class BookingController {
  constructor(private readonly bookingService: BookingService) {}

  @UseGuards(AuthGuard)
  @Post()
  async createBooking(@Body() bookingBody: createBookingDto, @User('uId') id: number) {
    return this.bookingService.createBooking(id, bookingBody);
  }

  @UseGuards(AuthGuard)
  @Get('history')
  async userBooking( @User('uId') id: number) {
    return this.bookingService.userBooking(id);
  }

  @UseGuards(AuthGuard)
  @Get('export')
  async exportBooking(@Query('from') fromDate: string, @Query('to') toDate: string, @Res() res: express.Response) {
    const data = await this.bookingService.exportBooking(fromDate, toDate);

  res.setHeader('Content-Type', 'application/json');
  res.setHeader(
    'Content-Disposition',
    'attachment; filename="bookings-export.json"',
  );  
  return res.send(data);
  }

  @UseGuards(AuthGuard)
  @Patch(':id')
  async updateBooking(@Param('id') id: number, @Body() bookingBody: createBookingDto) {
    return this.bookingService.updateBooking(id, bookingBody);
  }

  @UseGuards(AuthGuard)
  @Patch(':id/start')
  async startBooking(@Param('id') id: number, @Body('odometerStart') odometerStart: number) {
    return this.bookingService.startBooking(id, odometerStart);
  }

  @UseGuards(AuthGuard)
  @Patch(':id/close')
  async closeBooking(@Param('id') id: number, @Body() closeBody: closeBookingDto ) {
    return this.bookingService.closeBooking(id, closeBody);
  }

  @UseGuards(AuthGuard,RolesGuard)
  @Delete(':id')
  async deleteBooking(@Param('id') id: number) {
    return this.bookingService.deleteBooking(id);
  }
}   
