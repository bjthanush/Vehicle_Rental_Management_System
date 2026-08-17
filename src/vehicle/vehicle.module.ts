import { Module } from "@nestjs/common";
import { VehicleService } from "./vehicle.service";
import { VehicleController } from "./vehicle.controller";
import { AccountModule } from "../account/account.module";
import { RolesGuard } from "../utils/guards/role.guard";

@Module({
    imports :[AccountModule],
    controllers: [VehicleController],
    providers: [VehicleService, RolesGuard]
})
export class VehicleModule{}