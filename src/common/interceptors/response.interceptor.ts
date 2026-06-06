import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Request } from 'express';
import { Observable, map } from 'rxjs';

@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<Request>();
    const startTime = (request['startTime'] as number) ?? Date.now();

    return next.handle().pipe(
      map((data) => ({
        message: data ?? 'Success',
        responseCode: context.switchToHttp().getResponse().statusCode,
        timeExecution: new Date(startTime).toISOString(),
        duration: Date.now() - startTime,
      })),
    );
  }
}
