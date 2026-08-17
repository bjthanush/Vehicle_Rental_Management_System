import { BadRequestException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { DataSource, LessThan, MoreThan, Not, Repository } from 'typeorm';
import { AdjustmentBillingDto } from './dto/adjustment-billing.dto';
import { invoiceDetails } from '../utils/entities/invoice.entity';
import { adjustmentAmountCalulations } from './comman/adjument-amount-calculation';

@Injectable()
export class BillingService {
  constructor( 
      private dataSource: DataSource,
  ){}

  async adjustBilling(id: number, adjustmentBody: AdjustmentBillingDto){
    const {discount, damage} = adjustmentBody;

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
        const billingData = await queryRunner.manager.findOne(invoiceDetails,{
            where:{booking:{bId:id}, isActive: true}
        })

        if(!billingData){
            throw new NotFoundException('Billing not available');
        }
        const currentAmount = billingData.amount;
        const adjustedAmount = await adjustmentAmountCalulations(currentAmount, discount, damage);
        billingData.amount = adjustedAmount;

        const savedBilling = await queryRunner.manager.save(invoiceDetails, billingData);
        await queryRunner.commitTransaction();

        return{
            message:'Adjusted Billing',
            BillingDetails: savedBilling
        }
    } catch(error) {
        await queryRunner.rollbackTransaction();
        console.log(error);
        throw new BadRequestException(error);
    } finally {
        await queryRunner.release();
    } 

  }
}