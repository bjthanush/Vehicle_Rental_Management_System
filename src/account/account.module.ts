import { Module } from "@nestjs/common";
import { AccountController } from "./account.controller";
import { AccountService } from "./account.service";
import { RolesGuard } from "../utils/guards/role.guard";

@Module({
    imports :[],
    controllers: [AccountController],
    providers: [AccountService, RolesGuard],
    exports : [AccountService]
})
export class AccountModule{}