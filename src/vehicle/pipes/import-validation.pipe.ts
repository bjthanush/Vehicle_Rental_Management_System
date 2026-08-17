import { ArgumentMetadata, BadRequestException, Injectable, PipeTransform } from "@nestjs/common";
import { plainToInstance } from "class-transformer";
import { validate } from "class-validator";
import * as Excel from 'exceljs'
import { createVehicleDto } from "../dto/create-vehicle.dto";
@Injectable()
export class importExcelVaildationPipe implements PipeTransform{
    async transform(value: any, metadata: ArgumentMetadata) {
        if(!value.buffer){
            throw new BadRequestException('No File Uploaded');
        }

        const bufferData = Buffer.from(value.buffer, "base64");
        const workbook = new Excel.Workbook();
        await workbook.xlsx.load(bufferData as any);
    
        const worksheet = workbook.worksheets[0];
        if(!worksheet){
            throw new BadRequestException('No Data in File');
        }
        const vehicles:any = [];

        worksheet.eachRow(async (row, rowNumber) => {
            if (rowNumber === 1) return;

            const data = {
                model: row.getCell(1).text?.trim(),
                plate: row.getCell(2).text?.trim(),
                ratePerDay: parseInt(row.getCell(3).text),
                status: row.getCell(4).text?.trim() || "available",
                isActive: row.getCell(5).value === true || row.getCell(5).value === 'true'
            };

            const vehicleDto = plainToInstance(createVehicleDto, data);
            const errors = await validate(vehicleDto);

            if (errors.length > 0) {
                throw new BadRequestException(`Row ${rowNumber} - Validation Error`);
            }

            vehicles.push(vehicleDto);
        })
        return vehicles;
    }
}