import { Injectable } from '@nestjs/common';

@Injectable()
export class AppLoggerService {
  log(message: string) {
    console.log(`[Lab1] ${message}`);
  }
}
