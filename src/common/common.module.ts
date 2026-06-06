import { Global, Module } from '@nestjs/common';
import type { AppConfig } from './interfaces/app-config.interface';
import { AppLoggerService } from './services/app-logger.service';
import { APP_CONFIG, APP_LOGGER, ID_GENERATOR } from './tokens';

const appConfig: AppConfig = {
  port: 4001,
  defaultAvatar: 'https://api.dicebear.com/9.x/initials/svg?seed=User',
};

@Global()
@Module({
  providers: [
    {
      provide: APP_CONFIG,
      useValue: appConfig,
    },
    {
      provide: APP_LOGGER,
      useClass: AppLoggerService,
    },
    {
      provide: ID_GENERATOR,
      useFactory: (config: AppConfig) => {
        let currentId = 0;
        return () => ++currentId;
      },
      inject: [APP_CONFIG],
    },
  ],
  exports: [APP_CONFIG, APP_LOGGER, ID_GENERATOR],
})
export class CommonModule {}
