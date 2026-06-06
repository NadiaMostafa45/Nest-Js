import { Module, forwardRef } from '@nestjs/common';
import { UserModule } from '../user/user.module';
import { CoursesController } from './courses.controller';
import { CoursesService } from './courses.service';

@Module({
  imports: [forwardRef(() => UserModule)],
  controllers: [CoursesController],
  providers: [CoursesService],
  exports: [CoursesService],
})
export class CoursesModule {}
