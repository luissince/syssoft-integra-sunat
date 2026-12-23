import { MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { AppController, HomeController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { SoapClientService } from './common/soap/soap-client.service';
import { SoapResultService } from './common/soap/soap-result.service';
import { LoggerMiddleware } from './middleware/logger.middleware';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true, envFilePath: '.env' })],
  controllers: [HomeController, AppController],
  providers: [
    AppService,
    SoapClientService,
    SoapResultService
  ],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes({
      path: '*',
      method: RequestMethod.ALL,
    });
  }
}
