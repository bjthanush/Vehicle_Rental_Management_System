import { BadRequestException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { Between, DataSource, LessThan, MoreThan, Not, Repository } from 'typeorm';
import { createBookingDto } from './dto/create-booking.dto';
import { bookingDetails } from '../utils/entities/booking.entity';
import { bookingStatus } from '../utils/enum/status.booking.enum';
import { invoiceDetails } from '../utils/entities/invoice.entity';
import { closeBookingDto } from './dto/close-booking.dto';
import { totalAmountCalulations } from '../billing/comman/travel-amount-calculation';

@Injectable()
export class BookingService {
  constructor( 
      private dataSource: DataSource,
  ){}

  async createBooking(id : number, bookingBody : createBookingDto){
    const {vid, startDate, endDate} = bookingBody;

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try{
        const bookingOverExisting = await queryRunner.manager.exists(bookingDetails,{
            relations:['vehicle'],
            where:{
                vehicle:{vId:vid},
                isActive: true,
                bStartDate:LessThan(endDate),
                bEndDate: MoreThan(startDate)
            }
        })

        if(bookingOverExisting){
            throw new NotFoundException('Booking not available on the selected date');
        } 

        const newBooking = await queryRunner.manager.create(bookingDetails,{
            user:{uId:id},
            vehicle:{vId:vid},
            bStartDate:startDate,
            bEndDate:endDate,
            bStatus: bookingStatus.booked
        });

        const savedBooking = await queryRunner.manager.save(bookingDetails, newBooking);
        await queryRunner.commitTransaction();
        
        return{
            message:'Created Booking',
            bookingDetails: savedBooking
        }
    } catch(error) {
        await queryRunner.rollbackTransaction();
        console.log(error);
        throw new BadRequestException(error);
    } finally {
        await queryRunner.release()
    } 

  }

  async updateBooking(id : number, bookingBody : createBookingDto){
    const {vid, startDate, endDate} = bookingBody;

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try{
        const bookingData = await queryRunner.manager.findOne(bookingDetails,{
            relations:['vehicle'],
            where:{bId:id, isActive: true}
        });

        if(!bookingData){
            throw new NotFoundException('Booking not available to edit');
        }

        const bookingOverExisting = await queryRunner.manager.find(bookingDetails,{
            relations:['vehicle'],
            where:{
                vehicle:{vId:vid},
                bId:Not(id),
                bStartDate:LessThan(endDate),
                bEndDate: MoreThan(startDate)
            }
        })

        if(!bookingOverExisting.length){
            throw new NotFoundException('Booking not available on the selected date');
        }

        bookingData.vehicle.vId = vid;
        bookingData.bStartDate = startDate;
        bookingData.bEndDate = endDate;

        const savedBooking = await queryRunner.manager.save(bookingDetails, bookingData);
        await queryRunner.commitTransaction();
        
        return{
            message:'Updated Booking',
            bookingDetails: savedBooking
        }
    }catch(error){
        await queryRunner.rollbackTransaction();
        console.log(error);
        throw new BadRequestException(error);
    } finally {
        await queryRunner.release()
    } 

  }

  async deleteBooking (id: number){
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try{
        const bookingData = await queryRunner.manager.findOne(bookingDetails,{
            relations:['vehicle'],
            where:{bId:id}
        });

        if(!bookingData){
            throw new NotFoundException('Booking not available to delete');
        }

        bookingData.bStatus = bookingStatus.cancelled;
        bookingData.isActive = false;

        await queryRunner.manager.save(bookingDetails, bookingData);
        await queryRunner.commitTransaction();
        
        return{
            message:'Deleted Booking'
        }
    }catch(error){
        await queryRunner.rollbackTransaction();
        console.log(error);
        throw new BadRequestException(error);
    } finally {
        await queryRunner.release()
    }
  }


  async startBooking (id: number, odometerStart: number){
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try{
        const bookingData = await queryRunner.manager.findOne(bookingDetails,{
            relations:['vehicle'],
            where:{bId:id, isActive : true}
        });

        if(!bookingData){
            throw new NotFoundException('Booking is no longer available');
        }

        bookingData.bOdometerStart = odometerStart;
        bookingData.bStatus = bookingStatus.active;

        await queryRunner.manager.save(bookingDetails, bookingData);
        await queryRunner.commitTransaction();
        
        return{
            message:'Started Booking'
        }
    }catch(error){
        await queryRunner.rollbackTransaction();
        console.log(error);
        throw new BadRequestException(error);
    } finally {
        await queryRunner.release()
    }
  }


  async closeBooking (id: number, closeBody: closeBookingDto){
    const {odometerClose, discount, damage} = closeBody;

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try{
        const bookingData = await queryRunner.manager.findOne(bookingDetails,{
            relations:['vehicle'],
            where:{bId:id, isActive : true}
        });

        if(!bookingData){
            throw new NotFoundException('Booking is no longer available');
        }

        if(bookingData.bStatus === bookingStatus.pending){
            throw new BadRequestException('Booking already Closed moved to billing');
        }

        bookingData.bOdometerEnd = odometerClose;
        bookingData.bStatus = bookingStatus.pending;
        bookingData.isActive = false;

        const distance = odometerClose - bookingData.bOdometerStart ; 
        const totalAmount: number = await totalAmountCalulations(
            distance, 
            bookingData.vehicle.vRatePerDay, 
            Number(discount), 
            Number(damage)
        )

        const newBilling = await queryRunner.manager.create(invoiceDetails,{
            booking:{bId: bookingData.bId},
            totalDistance: distance,
            amount: totalAmount,
        });


        await queryRunner.manager.save(bookingData);
        await queryRunner.manager.save(newBilling);
        await queryRunner.commitTransaction();
        
        return{
            message:'Closed Booking'
        }
    }catch(error){
        await queryRunner.rollbackTransaction();
        console.log(error);
        throw new BadRequestException(error);
    } finally {
        await queryRunner.release()
    }
  }

    async userBooking (id: number){

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try{
        const bookingData = await queryRunner.manager.find(bookingDetails,{
            relations:['vehicle'],
            where:{user:{uId:id}}
        });

        if(!bookingData){
            throw new NotFoundException('No Booking Available');
        }

        await queryRunner.commitTransaction();
        
        return{
            message:'All Booking Details',
            BookingData: bookingData
        }
    }catch(error){
        await queryRunner.rollbackTransaction();
        console.log(error);
        throw new BadRequestException(error);
    } finally {
        await queryRunner.release()
    }
  }

  async exportBooking(fromDate: string, toDate: string) {
      const queryRunner = this.dataSource.createQueryRunner();
      await queryRunner.connect();
      await queryRunner.startTransaction();
  
      try{
          const bookingData = await queryRunner.manager.find(bookingDetails, {
              where: {bStartDate : Between(fromDate, toDate),isActive: true},
              relations:{vehicle: true}
          });
  
          if(!bookingData.length){
              return { message: 'No Booking Available'};
          }
  
          await queryRunner.commitTransaction();  
          return{
              vechicleDetails: bookingData
          }
  
      }
      catch(error){
          await queryRunner.rollbackTransaction();
          console.log(error);
          throw new BadRequestException(error);
      } finally {
          await queryRunner.release()
      }
    }

}