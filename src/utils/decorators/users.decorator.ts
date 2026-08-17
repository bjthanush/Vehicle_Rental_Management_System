import { createParamDecorator, ExecutionContext } from "@nestjs/common";

export const User = createParamDecorator(
    (data: 'uId' | 'roleId', ctx: ExecutionContext) => {
        const request = ctx.switchToHttp().getRequest();
        return request.user?.[data];
    }
)