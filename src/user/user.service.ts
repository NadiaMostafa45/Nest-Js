import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  forwardRef,
} from '@nestjs/common';
import type { AppConfig } from '../common/interfaces/app-config.interface';
import { AppLoggerService } from '../common/services/app-logger.service';
import { APP_CONFIG, APP_LOGGER, ID_GENERATOR } from '../common/tokens';
import { CoursesService } from '../courses/courses.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './entities/user.entity';

@Injectable()
export class UserService {
  private users: User[] = [];

  constructor(
    @Inject(ID_GENERATOR) private readonly nextId: () => number,
    @Inject(APP_CONFIG) private readonly config: AppConfig,
    @Inject(APP_LOGGER) private readonly logger: AppLoggerService,
    @Inject(forwardRef(() => CoursesService))
    private readonly coursesService: CoursesService,
  ) {}

  create(createUserDto: CreateUserDto) {
    if (this.users.some((user) => user.email === createUserDto.email)) {
      throw new ConflictException('Email already exists');
    }

    const courseIds = createUserDto.courses ?? [];
    for (const courseId of courseIds) {
      this.coursesService.findOne(courseId);
    }

    const user: User = {
      id: this.nextId(),
      firstName: createUserDto.firstName,
      lastName: createUserDto.lastName,
      age: createUserDto.age,
      password: createUserDto.password,
      email: createUserDto.email,
      role: createUserDto.role ?? 'student',
      courses: createUserDto.courses ?? [],
      avatar: createUserDto.avatar ?? this.config.defaultAvatar,
    };

    this.users.push(user);
    this.syncCourses(user);

    this.logger.log(`User created: ${user.email}`);
    return this.toResponse(user);
  }

  findAll() {
    return this.users.map((user) => this.toResponse(user));
  }

  findOne(id: number) {
    const user = this.users.find((item) => item.id === id);
    if (!user) {
      throw new NotFoundException(`User #${id} not found`);
    }
    return this.toResponse(user);
  }

  update(id: number, updateUserDto: UpdateUserDto) {
    const user = this.users.find((item) => item.id === id);
    if (!user) {
      throw new NotFoundException(`User #${id} not found`);
    }

    if (
      updateUserDto.email &&
      this.users.some(
        (item) => item.email === updateUserDto.email && item.id !== id,
      )
    ) {
      throw new ConflictException('Email already exists');
    }

    const previousCourses = [...user.courses];

    if (updateUserDto.courses) {
      for (const courseId of updateUserDto.courses) {
        this.coursesService.findOne(courseId);
      }
    }

    Object.assign(user, updateUserDto);

    if (updateUserDto.courses) {
      this.removeUserFromCourses(id, previousCourses);
      this.syncCourses(user);
    }

    this.logger.log(`User updated: ${user.email}`);
    return this.toResponse(user);
  }

  updateAvatar(id: number, filename: string) {
    const user = this.users.find((item) => item.id === id);
    if (!user) {
      throw new NotFoundException(`User #${id} not found`);
    }

    user.avatar = `/uploads/${filename}`;
    this.logger.log(`Avatar updated: ${user.email}`);
    return this.toResponse(user);
  }

  remove(id: number) {
    const index = this.users.findIndex((item) => item.id === id);
    if (index === -1) {
      throw new NotFoundException(`User #${id} not found`);
    }

    const [user] = this.users.splice(index, 1);
    this.removeUserFromCourses(id, user.courses);
    this.logger.log(`User removed: ${user.email}`);
    return this.toResponse(user);
  }

  validateCredentials(email: string, password: string) {
    const user = this.users.find(
      (item) => item.email === email && item.password === password,
    );

    if (!user) {
      return null;
    }

    return user;
  }

  addCourse(userId: number, courseId: number) {
    const user = this.users.find((item) => item.id === userId);
    if (!user) {
      throw new NotFoundException(`User #${userId} not found`);
    }

    if (!user.courses.includes(courseId)) {
      user.courses.push(courseId);
    }

    return user;
  }

  removeCourse(userId: number, courseId: number) {
    const user = this.users.find((item) => item.id === userId);
    if (!user) {
      throw new NotFoundException(`User #${userId} not found`);
    }

    user.courses = user.courses.filter((id) => id !== courseId);
    return user;
  }

  private syncCourses(user: User) {
    for (const courseId of user.courses) {
      this.coursesService.addStudent(courseId, user.id);
    }
  }

  private removeUserFromCourses(userId: number, courseIds: number[]) {
    for (const courseId of courseIds) {
      this.coursesService.removeStudent(courseId, userId);
    }
  }

  private toResponse(user: User) {
    const { password, ...safeUser } = user;
    return {
      ...safeUser,
      avatar: this.resolveAvatar(safeUser.avatar),
    };
  }

  private resolveAvatar(avatar: string) {
    if (avatar.startsWith('http') || avatar.startsWith('/uploads/')) {
      return avatar;
    }

    return `/uploads/${avatar}`;
  }
}
