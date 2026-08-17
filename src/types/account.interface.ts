import { Request } from "express";

export interface reqBodyWithUser extends Request{
    user:{
        uId: number;
        roleId: number;
    }
}