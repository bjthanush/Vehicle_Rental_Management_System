import { HttpException, HttpStatus, Logger } from "@nestjs/common";

export const throwServiceError = (error: any, logger: Logger, context: string) => {
    logger.error(`Error ${context}: ${error.message}`, error.stack);

    if(error instanceof HttpException){
        throw error;
    }
    else{
        throw new HttpException(
            error.message || 'Internal Server Error',
            HttpStatus.INTERNAL_SERVER_ERROR
        )
    }
}