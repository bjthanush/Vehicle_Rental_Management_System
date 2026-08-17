import { Module } from "@nestjs/common";
import { BookingService } from "./booking.service";
import { BookingController } from "./booking.controller";
import { RolesGuard } from "../utils/guards/role.guard";
import { AccountModule } from "../account/account.module";

@Module({
    imports :[AccountModule],
    controllers: [BookingController],
    providers: [BookingService, RolesGuard]
})
export class BookingModule{}