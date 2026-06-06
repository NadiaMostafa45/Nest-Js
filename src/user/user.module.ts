import { Module, forwardRef } from '@nestjs/common';
import { CoursesModule } from '../courses/courses.module';
import { UserController } from './user.controller';
import { UserService } from './user.service';

@Module({
  imports: [forwardRef(() => CoursesModule)],
  controllers: [UserController],
  providers: [UserService],
  exports: [UserService],
})
export class UserModule {}
