import { BadRequestException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { Between, DataSource, Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { vehicleDetails } from '../utils/entities/vehicle.entity';
import { createVehicleDto } from './dto/create-vehicle.dto';
import Excel from 'exceljs';
import { bookingDetails } from '../utils/entities/booking.entity';
import { bookingStatus } from '../utils/enum/status.booking.enum';

@Injectable()
export class VehicleService {
  constructor( 
      private configService: ConfigService,
      private dataSource: DataSource,
  ){}

  async displayVehicle() {
    const vehicleRecord = await this.dataSource.getRepository(vehicleDetails).find({where:{isActive: true}});
    if(vehicleRecord.length === 0){
        throw new NotFoundException('Vechile Not Available')
    }
    return vehicleRecord
  }

  async availabelVehicle() {
    const vehicleRecord = await this.dataSource.getRepository(vehicleDetails).find({where:{vStatus:'available', isActive: true}});
    if(vehicleRecord.length === 0){
        throw new NotFoundException('Vechile Not Available')
    }
    return vehicleRecord
  }

  async createVehicle(createVehicleBody: createVehicleDto) {
    const { model, plate, ratePerDay, status} = createVehicleBody

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try{
        const vehicleExist = await queryRunner.manager.exists(vehicleDetails, {
            where: {vPlate: createVehicleBody.plate, isActive: true}
        });

        if(vehicleExist){
            throw new NotFoundException('Vehicle already Exist');
        }

        const newVehicle = await queryRunner.manager.create(vehicleDetails, {
            vModel: model,
            vPlate: plate,
            vRatePerDay: ratePerDay,
            vStatus: status
        })

        const savedVehicle = await queryRunner.manager.save(newVehicle);

        await queryRunner.commitTransaction();  
        return{
            message: 'Created Successfully',
            vechicleDetails: savedVehicle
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

  async updateVehicle(id: number, createVehicleBody: createVehicleDto) {
    const { model, plate, ratePerDay, status} = createVehicleBody

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try{
        const vehicleData = await queryRunner.manager.findOne(vehicleDetails, {
            where: {vId: id, isActive: true}
        });

        if(!vehicleData){
            throw new NotFoundException('Vehicle Not Available');
        }

        vehicleData.vModel = model,
        vehicleData.vPlate = plate,
        vehicleData.vRatePerDay = ratePerDay,
        vehicleData.vStatus = status

        const savedVehicle = await queryRunner.manager.save(vehicleData);

        await queryRunner.commitTransaction();  
        return{
            message: 'Updated Successfully',
            vechicleDetails: savedVehicle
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


  async deleteVehicle(id: number) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try{
        const vehicleData = await queryRunner.manager.findOne(vehicleDetails, {
            where: {vId: id, isActive: true}
        });

        if(!vehicleData){
            throw new NotFoundException('Vehicle Not Available');
        }

        vehicleData.isActive = false
        vehicleData.vStatus = 'cancelled'

        const savedVehicle = await queryRunner.manager.save(vehicleData);

        await queryRunner.commitTransaction();  
        return{
            message: 'Deleted Successfully',
            vechicleDetails: savedVehicle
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

  async importVehicle(vechicleRecord){

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try{

        const vehicles = vechicleRecord.map(record=>{
            return queryRunner.manager.create(vehicleDetails, {
                vModel : record.model,
                vPlate : record.plate,
                vRatePerDay : record.ratePerDay,
                vStatus : record.status,
                isActive : record.isActive
            });
        });
            
        const allRecord = await queryRunner.manager.save(vehicleDetails, vehicles);
        await queryRunner.commitTransaction(); 

        return {
                message:"Imported Excel Data",
                vehicleRecord: allRecord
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

  async exportVehicle(){
    const vechicleRecord = await this.dataSource.getRepository(vehicleDetails).find();

    if(vechicleRecord.length === 0){
        throw new NotFoundException('Vechile Not Available')
    }

    const workbook = new Excel.Workbook();
    const worksheet = workbook.addWorksheet('All Records');

    worksheet.columns = [
        { header: 'Vehicle ID', key: 'vId', width: 10 },
        { header: 'Model', key: 'vModel', width: 10 },
        { header: 'Plate', key: 'vPlate', width: 10 },
        { header: 'RatePerDay', key: 'vRatePerDay', width: 10 },
        { header: 'Status', key: 'vStatus', width: 10 }
    ];

    worksheet.addRows(vechicleRecord);

    return await workbook.xlsx.writeBuffer();
  }

  async rentedOutVehicles() {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try{
        const vehicleData = await queryRunner.manager.find(bookingDetails, {
            where: {bStatus: bookingStatus.active, isActive: true},
            relations:{vehicle: true},
            select:{vehicle:{
                vModel:true,
                vPlate: true,
                vRatePerDay: true,
                vStatus: true,
            }}
        });

        if(!vehicleData){
            return { message: 'No Vehicles Available'};
        }

        await queryRunner.commitTransaction();  
        return{
            message: 'Out for Rental Vehicles Details',
            vechicleDetails: vehicleData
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

  async showBooking(id : number, fromDate: string, toDate: string) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try{
        const vehicleData = await queryRunner.manager.find(bookingDetails, {
            where: {vehicle: {vId : id}, bStartDate : Between(fromDate, toDate)},
            relations:{vehicle: true}
        });

        if(!vehicleData.length){
            return { message: 'No Vehicles Available'};
        }

        await queryRunner.commitTransaction();  
        return{
            message: 'Out for Rental Vehicles Details',
            vechicleDetails: vehicleData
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