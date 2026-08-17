export class ApiResponse<T> {
    data?: T | null;
    message: string;
    statusCode: number;

    constructor(data: T | null = null, message: string, statusCode: number = 200){
        this.data = data;
        this.message = message;
        this.statusCode = statusCode;
    }
}