import {
  Inject,
  Injectable,
  NotFoundException,
  forwardRef,
} from '@nestjs/common';
import { AppLoggerService } from '../common/services/app-logger.service';
import { APP_LOGGER, ID_GENERATOR } from '../common/tokens';
import { UserService } from '../user/user.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { Course } from './entities/course.entity';

@Injectable()
export class CoursesService {
  private courses: Course[] = [];

  constructor(
    @Inject(ID_GENERATOR) private readonly nextId: () => number,
    @Inject(APP_LOGGER) private readonly logger: AppLoggerService,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
  ) {}

  create(createCourseDto: CreateCourseDto) {
    const studentIds = createCourseDto.students ?? [];
    for (const userId of studentIds) {
      this.userService.findOne(userId);
    }

    const course: Course = {
      id: this.nextId(),
      name: createCourseDto.name,
      grade: createCourseDto.grade,
      students: createCourseDto.students ?? [],
    };

    this.courses.push(course);
    this.syncStudents(course);

    this.logger.log(`Course created: ${course.name}`);
    return course;
  }

  findAll() {
    return this.courses;
  }

  findOne(id: number) {
    const course = this.courses.find((item) => item.id === id);
    if (!course) {
      throw new NotFoundException(`Course #${id} not found`);
    }
    return course;
  }

  update(id: number, updateCourseDto: UpdateCourseDto) {
    const course = this.courses.find((item) => item.id === id);
    if (!course) {
      throw new NotFoundException(`Course #${id} not found`);
    }

    const previousStudents = [...course.students];

    if (updateCourseDto.students) {
      for (const userId of updateCourseDto.students) {
        this.userService.findOne(userId);
      }
    }

    Object.assign(course, updateCourseDto);

    if (updateCourseDto.students) {
      this.removeCourseFromUsers(id, previousStudents);
      this.syncStudents(course);
    }

    this.logger.log(`Course updated: ${course.name}`);
    return course;
  }

  remove(id: number) {
    const index = this.courses.findIndex((item) => item.id === id);
    if (index === -1) {
      throw new NotFoundException(`Course #${id} not found`);
    }

    const [course] = this.courses.splice(index, 1);
    this.removeCourseFromUsers(id, course.students);
    this.logger.log(`Course removed: ${course.name}`);
    return course;
  }

  addStudent(courseId: number, userId: number) {
    const course = this.findOne(courseId);
    if (!course.students.includes(userId)) {
      course.students.push(userId);
    }
    return course;
  }

  removeStudent(courseId: number, userId: number) {
    const course = this.findOne(courseId);
    course.students = course.students.filter((id) => id !== userId);
    return course;
  }

  private syncStudents(course: Course) {
    for (const userId of course.students) {
      this.userService.addCourse(userId, course.id);
    }
  }

  private removeCourseFromUsers(courseId: number, userIds: number[]) {
    for (const userId of userIds) {
      this.userService.removeCourse(userId, courseId);
    }
  }
}
