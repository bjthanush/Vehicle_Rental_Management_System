import { Module } from "@nestjs/common";
import { AccountModule } from "../account/account.module";
import { RolesGuard } from "../utils/guards/role.guard";
import { BillingController } from "./billing.controller";
import { BillingService } from "./billing.service";

@Module({
    imports :[AccountModule],
    controllers: [BillingController],
    providers: [BillingService, RolesGuard]
})
export class BillingModule{}