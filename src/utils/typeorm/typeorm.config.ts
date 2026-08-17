import { ConfigService } from "@nestjs/config";
import { TypeOrmModuleOptions } from "@nestjs/typeorm";
import { userDetails } from "../entities/user.entity";
import { userCred } from "../entities/cred.entity";

export const typeOrmConfig = (configService: ConfigService): TypeOrmModuleOptions => ({ //db config details
    type: configService.get<string>('DB_TYPE') as any,
    host: configService.get<string>('DB_HOST'),
    port: configService.get<number>('DB_PORT') as any,
    username: configService.get<string>('DB_USER') as any,
    password: configService.get<string>('DB_PASSWORD') as any,
    database: configService.get<string>('DB_NAME') as any,
    entities: [userDetails, userCred],
    synchronize: false,
})  