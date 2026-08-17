import { BadRequestException, Body, Controller, Delete, Get, Param, Patch, Post, Req, Request, UseGuards, UsePipes } from '@nestjs/common';
import { BillingService } from './billing.service';
import { AuthGuard } from '../utils/guards/auth.guard';
import { AdjustmentBillingDto } from './dto/adjustment-billing.dto';
import { Roles } from '../utils/decorators/role.decorator';
import { adjustBillingRoles } from '../utils/enum/roles.enum';

@Controller('bookings')
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  @UseGuards(AuthGuard)
  @Roles(...adjustBillingRoles)
  @Patch(':id/adjustments')
  async adjustmentBilling(@Param('id') id: number, @Body() adjustmentBody: AdjustmentBillingDto ) {
    return this.billingService.adjustBilling(id, adjustmentBody);
  }
}   
