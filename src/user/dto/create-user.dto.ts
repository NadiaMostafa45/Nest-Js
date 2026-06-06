import {
  IsArray,
  IsDefined,
  IsEmail,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
  MinLength,
} from 'class-validator';

export class CreateUserDto {
  @IsDefined()
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @IsDefined()
  @IsString()
  @IsNotEmpty()
  lastName: string;

  @IsDefined()
  @IsInt()
  @Min(1)
  age: number;

  @IsDefined()
  @IsString()
  @MinLength(6)
  password: string;

  @IsDefined()
  @IsEmail()
  email: string;

  @IsOptional()
  @IsIn(['admin', 'student'])
  role?: string;

  @IsOptional()
  @IsArray()
  @IsInt({ each: true })
  courses?: number[];

  @IsOptional()
  @IsString()
  avatar?: string;
}
